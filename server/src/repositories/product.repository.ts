import { prisma } from "../config/prisma";
import type { Prisma } from "@prisma/client";

const includeRelations = {
  category: true,
  rentalPlans: { where: { isActive: true }, orderBy: { tenureMonths: "asc" } },
  vendor: { select: { id: true, name: true } },
} satisfies Prisma.ProductInclude;

export const productRepository = {
  list: (where: Prisma.ProductWhereInput, skip: number, take: number, orderBy: Prisma.ProductOrderByWithRelationInput) =>
    prisma.product.findMany({ where, skip, take, orderBy, include: includeRelations }),

  count: (where: Prisma.ProductWhereInput) => prisma.product.count({ where }),

  findById: (id: string) =>
    prisma.product.findFirst({
      where: { id, deletedAt: null },
      include: includeRelations,
    }),

  findBySlug: (slug: string) =>
    prisma.product.findFirst({
      where: { slug, deletedAt: null },
      include: includeRelations,
    }),

  create: (data: Prisma.ProductCreateInput) =>
    prisma.product.create({ data, include: includeRelations }),

  update: (id: string, data: Prisma.ProductUpdateInput) =>
    prisma.product.update({ where: { id }, data, include: includeRelations }),

  softDelete: (id: string) =>
    prisma.product.update({
      where: { id },
      data: { deletedAt: new Date() },
    }),

  replaceRentalPlans: async (
    productId: string,
    plans: { tenureMonths: number; price: number }[]
  ) => {
    await prisma.$transaction([
      prisma.rentalPlan.deleteMany({ where: { productId } }),
      prisma.rentalPlan.createMany({
        data: plans.map((p) => ({ ...p, productId })),
      }),
    ]);
  },
};
