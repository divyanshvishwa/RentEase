import { z } from "zod";

export const createOrderSchema = z.object({
  shippingAddressId: z.string().cuid(),
  deliveryDate: z.coerce.date().refine((d) => d.getTime() > Date.now(), {
    message: "deliveryDate must be in the future",
  }),
  items: z
    .array(
      z.object({
        productId: z.string().cuid(),
        rentalPlanId: z.string().cuid(),
        quantity: z.number().int().positive().max(20).default(1),
      })
    )
    .min(1, "At least one item is required"),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
