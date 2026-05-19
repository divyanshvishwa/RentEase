import { z } from "zod";
import { ProductStatus } from "@prisma/client";

export const createProductSchema = z.object({
  name: z.string().min(2).max(200),
  description: z.string().min(10).max(5000),
  categoryId: z.string().cuid(),
  images: z.array(z.string().url()).max(10).default([]),
  basePrice: z.number().int().nonnegative(),
  deposit: z.number().int().nonnegative().default(0),
  stock: z.number().int().nonnegative().default(0),
  status: z.nativeEnum(ProductStatus).optional(),
  rentalPlans: z
    .array(
      z.object({
        tenureMonths: z.number().int().positive().max(60),
        price: z.number().int().positive(),
      })
    )
    .min(1, "At least one rental plan is required"),
});

export const updateProductSchema = createProductSchema.partial().extend({
  rentalPlans: createProductSchema.shape.rentalPlans.optional(),
});

export const listProductsQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().max(100).optional(),
  search: z.string().trim().min(1).max(200).optional(),
  categoryId: z.string().cuid().optional(),
  categorySlug: z.string().optional(),
  vendorId: z.string().cuid().optional(),
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().nonnegative().optional(),
  status: z.nativeEnum(ProductStatus).optional(),
  sort: z.enum(["newest", "priceAsc", "priceDesc"]).optional(),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;
