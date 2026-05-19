import type { Prisma } from "@prisma/client";
import { productRepository } from "../repositories/product.repository";
import { ForbiddenError, NotFoundError } from "../utils/errors";
import { buildMeta } from "../utils/pagination";
import type {
  CreateProductInput,
  ListProductsQuery,
  UpdateProductInput,
} from "../validators/product.validator";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);

export const productService = {
  async list(query: ListProductsQuery) {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;
    const skip = (page - 1) * pageSize;

    const where: Prisma.ProductWhereInput = {
      deletedAt: null,
      ...(query.status ? { status: query.status } : { status: "ACTIVE" }),
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search, mode: "insensitive" } },
              { description: { contains: query.search, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(query.categoryId ? { categoryId: query.categoryId } : {}),
      ...(query.categorySlug
        ? { category: { slug: query.categorySlug } }
        : {}),
      ...(query.vendorId ? { vendorId: query.vendorId } : {}),
      ...(query.minPrice !== undefined || query.maxPrice !== undefined
        ? {
            basePrice: {
              ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
              ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
            },
          }
        : {}),
    };

    const orderBy: Prisma.ProductOrderByWithRelationInput =
      query.sort === "priceAsc"
        ? { basePrice: "asc" }
        : query.sort === "priceDesc"
        ? { basePrice: "desc" }
        : { createdAt: "desc" };

    const [items, total] = await Promise.all([
      productRepository.list(where, skip, pageSize, orderBy),
      productRepository.count(where),
    ]);

    return { items, meta: buildMeta(total, page, pageSize) };
  },

  async getByIdOrSlug(idOrSlug: string) {
    const product =
      (await productRepository.findById(idOrSlug)) ??
      (await productRepository.findBySlug(idOrSlug));
    if (!product) throw new NotFoundError("Product not found");
    return product;
  },

  async create(vendorId: string, input: CreateProductInput) {
    const base = slugify(input.name);
    const slug = `${base}-${Date.now().toString(36)}`;
    return productRepository.create({
      name: input.name,
      slug,
      description: input.description,
      images: input.images,
      basePrice: input.basePrice,
      deposit: input.deposit,
      stock: input.stock,
      status: input.status ?? "ACTIVE",
      vendor: { connect: { id: vendorId } },
      category: { connect: { id: input.categoryId } },
      rentalPlans: { create: input.rentalPlans },
    });
  },

  async update(
    productId: string,
    actor: { id: string; role: "USER" | "VENDOR" | "ADMIN" },
    input: UpdateProductInput
  ) {
    const existing = await productRepository.findById(productId);
    if (!existing) throw new NotFoundError("Product not found");
    if (actor.role !== "ADMIN" && existing.vendorId !== actor.id) {
      throw new ForbiddenError("Cannot modify another vendor's product");
    }

    if (input.rentalPlans) {
      await productRepository.replaceRentalPlans(productId, input.rentalPlans);
    }

    const data: Prisma.ProductUpdateInput = {
      ...(input.name ? { name: input.name } : {}),
      ...(input.description ? { description: input.description } : {}),
      ...(input.images ? { images: input.images } : {}),
      ...(input.basePrice !== undefined ? { basePrice: input.basePrice } : {}),
      ...(input.deposit !== undefined ? { deposit: input.deposit } : {}),
      ...(input.stock !== undefined ? { stock: input.stock } : {}),
      ...(input.status ? { status: input.status } : {}),
      ...(input.categoryId
        ? { category: { connect: { id: input.categoryId } } }
        : {}),
    };

    return productRepository.update(productId, data);
  },

  async remove(
    productId: string,
    actor: { id: string; role: "USER" | "VENDOR" | "ADMIN" }
  ) {
    const existing = await productRepository.findById(productId);
    if (!existing) throw new NotFoundError("Product not found");
    if (actor.role !== "ADMIN" && existing.vendorId !== actor.id) {
      throw new ForbiddenError("Cannot delete another vendor's product");
    }
    await productRepository.softDelete(productId);
  },
};
