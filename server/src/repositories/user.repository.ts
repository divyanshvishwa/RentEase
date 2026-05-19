import { prisma } from "../config/prisma";
import type { Prisma, User } from "@prisma/client";

export const userRepository = {
  findByEmail: (email: string): Promise<User | null> =>
    prisma.user.findFirst({ where: { email, deletedAt: null } }),

  findById: (id: string): Promise<User | null> =>
    prisma.user.findFirst({ where: { id, deletedAt: null } }),

  create: (data: Prisma.UserCreateInput): Promise<User> =>
    prisma.user.create({ data }),

  list: (args: Prisma.UserFindManyArgs) => prisma.user.findMany(args),

  count: (where: Prisma.UserWhereInput) => prisma.user.count({ where }),

  update: (id: string, data: Prisma.UserUpdateInput) =>
    prisma.user.update({ where: { id }, data }),

  softDelete: (id: string) =>
    prisma.user.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    }),
};
