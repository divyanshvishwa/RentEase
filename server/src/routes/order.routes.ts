import { Router } from "express";
import { authenticate } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { orderController } from "../controllers/order.controller";
import { createOrderSchema } from "../validators/order.validator";

const router = Router();
router.use(authenticate);

router.post("/", validate({ body: createOrderSchema }), orderController.create);
router.get("/", orderController.myOrders);
router.get("/:id", orderController.getOne);
router.post("/:id/cancel", orderController.cancel);

export default router;
