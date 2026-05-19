import type { Request, Response } from "express";
import { Role } from "@prisma/client";
import { orderService } from "../services/order.service";
import { asyncHandler } from "../utils/asyncHandler";
import { created, ok } from "../utils/response";
import { UnauthorizedError } from "../utils/errors";

export const orderController = {
  create: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new UnauthorizedError();
    const order = await orderService.create(req.user.id, req.body);
    return created(res, order);
  }),

  myOrders: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new UnauthorizedError();
    const { items, meta } = await orderService.listForUser(req.user.id, req.query);
    return ok(res, items, meta);
  }),

  getOne: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new UnauthorizedError();
    const order = await orderService.getForUser(
      req.user.id,
      req.params.id,
      req.user.role === Role.ADMIN
    );
    return ok(res, order);
  }),

  cancel: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new UnauthorizedError();
    const order = await orderService.cancel(
      req.user.id,
      req.params.id,
      req.user.role === Role.ADMIN
    );
    return ok(res, order);
  }),
};
