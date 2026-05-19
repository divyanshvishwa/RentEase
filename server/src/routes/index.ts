import { Router } from "express";
import authRoutes from "./auth.routes";
import productRoutes from "./product.routes";
import categoryRoutes from "./category.routes";
import addressRoutes from "./address.routes";
import orderRoutes from "./order.routes";
import rentalRoutes from "./rental.routes";
import maintenanceRoutes from "./maintenance.routes";
import adminRoutes from "./admin.routes";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok", time: new Date().toISOString() } });
});

router.use("/auth", authRoutes);
router.use("/products", productRoutes);
router.use("/categories", categoryRoutes);
router.use("/addresses", addressRoutes);
router.use("/orders", orderRoutes);
router.use("/rentals", rentalRoutes);
router.use("/maintenance-requests", maintenanceRoutes);
router.use("/admin", adminRoutes);

export default router;
