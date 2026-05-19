import { Router } from "express";
import { Role } from "@prisma/client";
import { prisma } from "../config/prisma";
import { authenticate } from "../middlewares/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { ok } from "../utils/response";
import { ForbiddenError, NotFoundError, UnauthorizedError } from "../utils/errors";
import { buildMeta, parsePagination } from "../utils/pagination";

const router = Router();
router.use(authenticate);

/**
 * GET /rentals
 *  - USER: their own rentals
 *  - VENDOR: rentals on their products
 *  - ADMIN: all rentals
 */
router.get(
  "/",
  asyncHandler(async (req, res) => {
    if (!req.user) throw new UnauthorizedError();
    const { page, pageSize, skip, take } = parsePagination(req.query);

    const where =
      req.user.role === Role.ADMIN
        ? {}
        : req.user.role === Role.VENDOR
        ? { product: { vendorId: req.user.id } }
        : { userId: req.user.id };

    const [items, total] = await Promise.all([
      prisma.rental.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: {
          product: true,
          rentalPlan: true,
          user: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.rental.count({ where }),
    ]);

    return ok(res, items, buildMeta(total, page, pageSize));
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    if (!req.user) throw new UnauthorizedError();
    const rental = await prisma.rental.findUnique({
      where: { id: req.params.id },
      include: { product: true, rentalPlan: true, maintenanceRequests: true },
    });
    if (!rental) throw new NotFoundError("Rental not found");
    if (
      req.user.role === Role.USER &&
      rental.userId !== req.user.id
    ) {
      throw new ForbiddenError();
    }
    if (req.user.role === Role.VENDOR) {
      const prod = await prisma.product.findUnique({
        where: { id: rental.productId },
        select: { vendorId: true },
      });
      if (prod?.vendorId !== req.user.id) throw new ForbiddenError();
    }
    return ok(res, rental);
  })
);

export default router;
