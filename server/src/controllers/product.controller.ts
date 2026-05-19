import type { Request, Response } from "express";
import { productService } from "../services/product.service";
import { asyncHandler } from "../utils/asyncHandler";
import { created, noContent, ok } from "../utils/response";
import { UnauthorizedError } from "../utils/errors";

export const productController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const result = await productService.list(req.query as never);
    return ok(res, result.items, result.meta);
  }),

  get: asyncHandler(async (req: Request, res: Response) => {
    const product = await productService.getByIdOrSlug(req.params.id);
    return ok(res, product);
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new UnauthorizedError();
    const product = await productService.create(req.user.id, req.body);
    return created(res, product);
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new UnauthorizedError();
    const product = await productService.update(
      req.params.id,
      req.user,
      req.body
    );
    return ok(res, product);
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new UnauthorizedError();
    await productService.remove(req.params.id, req.user);
    return noContent(res);
  }),
};
