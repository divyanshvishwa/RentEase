import { Router } from "express";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { authenticate, authorize } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { asyncHandler } from "../utils/asyncHandler";
import { created, ok } from "../utils/response";

const router = Router();

const createSchema = z.object({
  name: z.string().min(2).max(80),
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "lowercase letters, numbers, dashes only"),
  description: z.string().max(500).optional(),
});

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const items = await prisma.category.findMany({ orderBy: { name: "asc" } });
    return ok(res, items);
  })
);

router.post(
  "/",
  authenticate,
  authorize(Role.ADMIN),
  validate({ body: createSchema }),
  asyncHandler(async (req, res) => {
    const category = await prisma.category.create({ data: req.body });
    return created(res, category);
  })
);

export default router;
