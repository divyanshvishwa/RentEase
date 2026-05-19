import type { Request, Response, NextFunction } from "express";

/** Wrap async route handlers to forward errors to Express. */
export const asyncHandler =
  <T = unknown>(
    fn: (req: Request, res: Response, next: NextFunction) => Promise<T>
  ) =>
  (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
