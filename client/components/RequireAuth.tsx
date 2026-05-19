"use client";

import { useRouter } from "next/navigation";
import { useEffect, type PropsWithChildren } from "react";
import { useAuthStore } from "@/store/auth.store";
import type { Role } from "@/types";

interface Props extends PropsWithChildren {
  roles?: Role[];
}

export function RequireAuth({ children, roles }: Props) {
  const router = useRouter();
  const { user, accessToken } = useAuthStore();

  useEffect(() => {
    if (!accessToken) {
      router.replace("/login");
      return;
    }
    if (roles && user && !roles.includes(user.role)) {
      router.replace("/");
    }
  }, [accessToken, user, roles, router]);

  if (!accessToken) return null;
  if (roles && user && !roles.includes(user.role)) return null;
  return <>{children}</>;
}
