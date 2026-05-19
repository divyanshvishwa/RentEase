import { Router } from "express";
import { OrderStatus, Role } from "@prisma/client";
import { prisma } from "../config/prisma";
import { authenticate, authorize } from "../middlewares/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { ok } from "../utils/response";
import { buildMeta, parsePagination } from "../utils/pagination";

const router = Router();
router.use(authenticate, authorize(Role.ADMIN));

// Users listing
router.get(
  "/users",
  asyncHandler(async (req, res) => {
    const { page, pageSize, skip, take } = parsePagination(req.query);
    const [items, total] = await Promise.all([
      prisma.user.findMany({
        where: { deletedAt: null },
        skip,
        take,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      }),
      prisma.user.count({ where: { deletedAt: null } }),
    ]);
    return ok(res, items, buildMeta(total, page, pageSize));
  })
);

// Disable / enable user
router.patch(
  "/users/:id/active",
  asyncHandler(async (req, res) => {
    const isActive = Boolean(req.body?.isActive);
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { isActive },
      select: { id: true, isActive: true },
    });
    return ok(res, user);
  })
);

// Analytics summary
router.get(
  "/analytics",
  asyncHandler(async (_req, res) => {
    const [users, vendors, products, activeRentals, revenueAgg] =
      await Promise.all([
        prisma.user.count({ where: { role: Role.USER, deletedAt: null } }),
        prisma.user.count({ where: { role: Role.VENDOR, deletedAt: null } }),
        prisma.product.count({ where: { deletedAt: null } }),
        prisma.rental.count({ where: { status: "ACTIVE" } }),
        prisma.order.aggregate({
          _sum: { total: true },
          where: { status: { in: [OrderStatus.CONFIRMED, OrderStatus.COMPLETED] } },
        }),
      ]);
    return ok(res, {
      users,
      vendors,
      products,
      activeRentals,
      totalRevenue: revenueAgg._sum.total ?? 0,
    });
  })
);

export default router;
