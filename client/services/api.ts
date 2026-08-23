import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
} from "axios";
import { useAuthStore } from "@/store/auth.store";
import type { ApiResponse } from "@/types";

const baseURL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

export const api: AxiosInstance = axios.create({
  baseURL,
  withCredentials: false,
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers = config.headers ?? {};
    (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
  }
  return config;
});

// Single-flight refresh promise to avoid stampedes.
let refreshing: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const { refreshToken, setTokens, clear } = useAuthStore.getState();
  if (!refreshToken) return null;
  try {
    const res = await axios.post<ApiResponse<{ accessToken: string; refreshToken: string }>>(
      `${baseURL}/auth/refresh`,
      { refreshToken }
    );
    if (res.data.success) {
      setTokens(res.data.data.accessToken, res.data.data.refreshToken);
      return res.data.data.accessToken;
    }
    clear();
    return null;
  } catch {
    clear();
    return null;
  }
}

api.interceptors.response.use(
  (r) => r,
  async (error: AxiosError) => {
    const original = error.config as AxiosRequestConfig & { _retry?: boolean };
    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !original.url?.includes("/auth/")
    ) {
      original._retry = true;
      refreshing = refreshing ?? refreshAccessToken();
      const newToken = await refreshing;
      refreshing = null;
      if (newToken) {
        original.headers = original.headers ?? {};
        (original.headers as Record<string, string>).Authorization = `Bearer ${newToken}`;
        return api.request(original);
      }
    }
    return Promise.reject(error);
  }
);

/** Unwrap our API envelope or throw the embedded error message. */
export async function apiRequest<T>(config: AxiosRequestConfig): Promise<T> {
  try {
    const res = await api.request<ApiResponse<T>>(config);
    if (res.data.success) return res.data.data;
    throw new Error(res.data.error.message);
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const body = err.response?.data as ApiResponse<T> | undefined;
      if (body && "error" in body) {
        const errorObj = body.error as { message?: string; details?: Record<string, string[] | string> };
        if (errorObj.details && typeof errorObj.details === "object") {
          const detailMsgs = Object.entries(errorObj.details)
            .flatMap(([field, msgs]) =>
              Array.isArray(msgs) ? msgs.map((m) => `${field}: ${m}`) : [`${field}: ${msgs}`]
            )
            .join(", ");
          if (detailMsgs) {
            throw new Error(`${errorObj.message || "Validation failed"} (${detailMsgs})`);
          }
        }
        throw new Error(errorObj.message || "Request failed");
      }
      throw new Error(err.message);
    }
    throw err;
  }
}

export async function apiRequestWithMeta<T>(
  config: AxiosRequestConfig
): Promise<{ data: T; meta?: ApiResponse<T> extends { meta?: infer M } ? M : never }> {
  const res = await api.request<ApiResponse<T>>(config);
  if (!res.data.success) throw new Error(res.data.error.message);
  return { data: res.data.data, meta: res.data.meta as never };
}
