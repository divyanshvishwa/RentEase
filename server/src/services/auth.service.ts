import bcrypt from "bcrypt";
import { Role, type User } from "@prisma/client";
import { env } from "../config/env";
import { userRepository } from "../repositories/user.repository";
import { refreshTokenRepository } from "../repositories/refreshToken.repository";
import {
  ConflictError,
  UnauthorizedError,
  ForbiddenError,
} from "../utils/errors";
import {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt";
import type { LoginInput, RegisterInput } from "../validators/auth.validator";

const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000; // mirrors JWT_REFRESH_EXPIRES_IN default

const sanitize = (u: User) => {
  // Never leak password hash; explicitly omit.
  const { passwordHash: _ph, deletedAt: _d, ...rest } = u;
  return rest;
};

const issueTokens = async (user: User) => {
  const payload = { sub: user.id, role: user.role, email: user.email };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  await refreshTokenRepository.create(
    user.id,
    hashToken(refreshToken),
    new Date(Date.now() + REFRESH_TTL_MS)
  );
  return { accessToken, refreshToken };
};

export const authService = {
  async register(input: RegisterInput) {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) throw new ConflictError("Email already registered");

    const passwordHash = await bcrypt.hash(
      input.password,
      env.BCRYPT_SALT_ROUNDS
    );

    const user = await userRepository.create({
      email: input.email,
      name: input.name,
      phone: input.phone,
      passwordHash,
      role: input.role === Role.VENDOR ? Role.VENDOR : Role.USER,
    });

    const tokens = await issueTokens(user);
    return { user: sanitize(user), ...tokens };
  },

  async login({ email, password }: LoginInput) {
    const user = await userRepository.findByEmail(email);
    if (!user) throw new UnauthorizedError("Invalid credentials");
    if (!user.isActive) throw new ForbiddenError("Account disabled");

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedError("Invalid credentials");

    const tokens = await issueTokens(user);
    return { user: sanitize(user), ...tokens };
  },

  async refresh(refreshToken: string) {
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new UnauthorizedError("Invalid refresh token");
    }

    const stored = await refreshTokenRepository.findValid(
      hashToken(refreshToken)
    );
    if (!stored) throw new UnauthorizedError("Refresh token revoked");

    const user = await userRepository.findById(payload.sub);
    if (!user || !user.isActive) throw new UnauthorizedError();

    // Rotate: revoke old, issue new pair.
    await refreshTokenRepository.revoke(stored.id);
    const tokens = await issueTokens(user);
    return { user: sanitize(user), ...tokens };
  },

  async logout(refreshToken: string) {
    const stored = await refreshTokenRepository.findValid(
      hashToken(refreshToken)
    );
    if (stored) await refreshTokenRepository.revoke(stored.id);
  },

  async me(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) throw new UnauthorizedError();
    return sanitize(user);
  },
};
