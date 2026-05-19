import { OrderStatus, Prisma, RentalStatus } from "@prisma/client";
import { prisma } from "../config/prisma";
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} from "../utils/errors";
import { buildMeta, parsePagination } from "../utils/pagination";
import type { CreateOrderInput } from "../validators/order.validator";

const monthsToMs = (m: number) => m * 30 * 24 * 60 * 60 * 1000;

export const orderService = {
  /**
   * Atomic checkout: validates each item, decrements stock, creates the Order
   * with line items, and provisions a Rental row per item with start/end dates.
   */
  async create(userId: string, input: CreateOrderInput) {
    return prisma.$transaction(async (tx) => {
      const address = await tx.address.findFirst({
        where: { id: input.shippingAddressId, userId, deletedAt: null },
      });
      if (!address) throw new BadRequestError("Invalid shipping address");

      let subtotal = 0;
      let depositTotal = 0;

      const itemPayloads: Prisma.OrderItemCreateWithoutOrderInput[] = [];
      const rentalSeeds: Array<{
        productId: string;
        rentalPlanId: string;
        endDate: Date;
      }> = [];

      for (const it of input.items) {
        const product = await tx.product.findFirst({
          where: { id: it.productId, deletedAt: null, status: "ACTIVE" },
        });
        if (!product) {
          throw new BadRequestError(`Product ${it.productId} unavailable`);
        }
        if (product.stock < it.quantity) {
          throw new BadRequestError(`Insufficient stock for ${product.name}`);
        }

        const plan = await tx.rentalPlan.findFirst({
          where: {
            id: it.rentalPlanId,
            productId: product.id,
            isActive: true,
          },
        });
        if (!plan) throw new BadRequestError("Invalid rental plan");

        const lineTotal = plan.price * it.quantity;
        const lineDeposit = product.deposit * it.quantity;
        subtotal += lineTotal;
        depositTotal += lineDeposit;

        itemPayloads.push({
          product: { connect: { id: product.id } },
          rentalPlan: { connect: { id: plan.id } },
          quantity: it.quantity,
          unitPrice: plan.price,
          deposit: product.deposit,
        });

        const endDate = new Date(
          input.deliveryDate.getTime() + monthsToMs(plan.tenureMonths)
        );

        for (let i = 0; i < it.quantity; i++) {
          rentalSeeds.push({
            productId: product.id,
            rentalPlanId: plan.id,
            endDate,
          });
        }

        await tx.product.update({
          where: { id: product.id },
          data: { stock: { decrement: it.quantity } },
        });
      }

      const order = await tx.order.create({
        data: {
          userId,
          shippingAddressId: address.id,
          status: OrderStatus.CONFIRMED,
          subtotal,
          depositTotal,
          total: subtotal + depositTotal,
          deliveryDate: input.deliveryDate,
          items: { create: itemPayloads },
        },
        include: { items: true },
      });

      await tx.rental.createMany({
        data: rentalSeeds.map((r) => ({
          orderId: order.id,
          userId,
          productId: r.productId,
          rentalPlanId: r.rentalPlanId,
          startDate: input.deliveryDate,
          endDate: r.endDate,
          status: RentalStatus.ACTIVE,
        })),
      });

      return tx.order.findUniqueOrThrow({
        where: { id: order.id },
        include: {
          items: { include: { product: true, rentalPlan: true } },
          shippingAddress: true,
          rentals: true,
        },
      });
    });
  },

  async listForUser(userId: string, query: Record<string, unknown>) {
    const { page, pageSize, skip, take } = parsePagination(query);
    const [items, total] = await Promise.all([
      prisma.order.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        skip,
        take,
        include: {
          items: { include: { product: true, rentalPlan: true } },
          shippingAddress: true,
        },
      }),
      prisma.order.count({ where: { userId } }),
    ]);
    return { items, meta: buildMeta(total, page, pageSize) };
  },

  async getForUser(userId: string, orderId: string, isAdmin: boolean) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: { include: { product: true, rentalPlan: true } },
        shippingAddress: true,
        rentals: true,
      },
    });
    if (!order) throw new NotFoundError("Order not found");
    if (!isAdmin && order.userId !== userId) throw new ForbiddenError();
    return order;
  },

  async cancel(userId: string, orderId: string, isAdmin: boolean) {
    return prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      });
      if (!order) throw new NotFoundError("Order not found");
      if (!isAdmin && order.userId !== userId) throw new ForbiddenError();
      if (order.status !== OrderStatus.CONFIRMED && order.status !== OrderStatus.PENDING) {
        throw new BadRequestError("Order cannot be cancelled in its current state");
      }

      // Restock products and cancel rentals.
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
      await tx.rental.updateMany({
        where: { orderId: order.id, status: RentalStatus.ACTIVE },
        data: { status: RentalStatus.CANCELLED },
      });

      return tx.order.update({
        where: { id: order.id },
        data: { status: OrderStatus.CANCELLED },
      });
    });
  },
};
