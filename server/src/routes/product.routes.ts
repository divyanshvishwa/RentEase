import { Router } from "express";
import { Role } from "@prisma/client";
import { authenticate, authorize } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { productController } from "../controllers/product.controller";
import {
  createProductSchema,
  listProductsQuerySchema,
  updateProductSchema,
} from "../validators/product.validator";

const router = Router();

router.get("/", validate({ query: listProductsQuerySchema }), productController.list);
router.get("/:id", productController.get);

router.post(
  "/",
  authenticate,
  authorize(Role.VENDOR, Role.ADMIN),
  validate({ body: createProductSchema }),
  productController.create
);

router.patch(
  "/:id",
  authenticate,
  authorize(Role.VENDOR, Role.ADMIN),
  validate({ body: updateProductSchema }),
  productController.update
);

router.delete(
  "/:id",
  authenticate,
  authorize(Role.VENDOR, Role.ADMIN),
  productController.remove
);

export default router;
