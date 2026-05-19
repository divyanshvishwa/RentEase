import { Router } from "express";
import { z } from "zod";
import { MaintenanceStatus, Role } from "@prisma/client";
import { prisma } from "../config/prisma";
import { authenticate, authorize } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { asyncHandler } from "../utils/asyncHandler";
import { created, ok } from "../utils/response";
import { ForbiddenError, NotFoundError, UnauthorizedError } from "../utils/errors";
import { buildMeta, parsePagination } from "../utils/pagination";

const router = Router();
router.use(authenticate);

const createSchema = z.object({
  rentalId: z.string().cuid(),
  description: z.string().min(10).max(2000),
});

const updateSchema = z.object({
  status: z.nativeEnum(MaintenanceStatus),
  resolution: z.string().max(2000).optional(),
});

// Create – user opens a maintenance request for their own rental.
router.post(
  "/",
  validate({ body: createSchema }),
  asyncHandler(async (req, res) => {
    if (!req.user) throw new UnauthorizedError();
    const rental = await prisma.rental.findUnique({
      where: { id: req.body.rentalId },
    });
    if (!rental) throw new NotFoundError("Rental not found");
    if (rental.userId !== req.user.id) throw new ForbiddenError();

    const request = await prisma.maintenanceRequest.create({
      data: {
        rentalId: rental.id,
        userId: req.user.id,
        description: req.body.description,
      },
    });
    return created(res, request);
  })
);

// List – scoped by role.
router.get(
  "/",
  asyncHandler(async (req, res) => {
    if (!req.user) throw new UnauthorizedError();
    const { page, pageSize, skip, take } = parsePagination(req.query);

    const where =
      req.user.role === Role.ADMIN
        ? {}
        : req.user.role === Role.VENDOR
        ? { rental: { product: { vendorId: req.user.id } } }
        : { userId: req.user.id };

    const [items, total] = await Promise.all([
      prisma.maintenanceRequest.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: {
          rental: { include: { product: true } },
          user: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.maintenanceRequest.count({ where }),
    ]);

    return ok(res, items, buildMeta(total, page, pageSize));
  })
);

// Update – vendor (own product) or admin updates status/resolution.
router.patch(
  "/:id",
  authorize(Role.VENDOR, Role.ADMIN),
  validate({ body: updateSchema }),
  asyncHandler(async (req, res) => {
    if (!req.user) throw new UnauthorizedError();
    const mr = await prisma.maintenanceRequest.findUnique({
      where: { id: req.params.id },
      include: { rental: { include: { product: true } } },
    });
    if (!mr) throw new NotFoundError("Maintenance request not found");
    if (
      req.user.role === Role.VENDOR &&
      mr.rental.product.vendorId !== req.user.id
    ) {
      throw new ForbiddenError();
    }
    const updated = await prisma.maintenanceRequest.update({
      where: { id: mr.id },
      data: { status: req.body.status, resolution: req.body.resolution },
    });
    return ok(res, updated);
  })
);

export default router;
