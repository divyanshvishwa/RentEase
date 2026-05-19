import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { authenticate } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { asyncHandler } from "../utils/asyncHandler";
import { created, noContent, ok } from "../utils/response";
import { ForbiddenError, NotFoundError, UnauthorizedError } from "../utils/errors";

const router = Router();
router.use(authenticate);

const addressSchema = z.object({
  line1: z.string().min(3).max(200),
  line2: z.string().max(200).optional(),
  city: z.string().min(2).max(80),
  state: z.string().min(2).max(80),
  postalCode: z.string().min(3).max(20),
  country: z.string().length(2).default("IN"),
  isDefault: z.boolean().optional(),
});

router.get(
  "/",
  asyncHandler(async (req, res) => {
    if (!req.user) throw new UnauthorizedError();
    const items = await prisma.address.findMany({
      where: { userId: req.user.id, deletedAt: null },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });
    return ok(res, items);
  })
);

router.post(
  "/",
  validate({ body: addressSchema }),
  asyncHandler(async (req, res) => {
    if (!req.user) throw new UnauthorizedError();
    if (req.body.isDefault) {
      await prisma.address.updateMany({
        where: { userId: req.user.id, isDefault: true },
        data: { isDefault: false },
      });
    }
    const addr = await prisma.address.create({
      data: { ...req.body, userId: req.user.id },
    });
    return created(res, addr);
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    if (!req.user) throw new UnauthorizedError();
    const addr = await prisma.address.findUnique({ where: { id: req.params.id } });
    if (!addr || addr.deletedAt) throw new NotFoundError("Address not found");
    if (addr.userId !== req.user.id) throw new ForbiddenError();
    await prisma.address.update({
      where: { id: addr.id },
      data: { deletedAt: new Date() },
    });
    return noContent(res);
  })
);

export default router;
