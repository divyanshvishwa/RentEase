import type { NextFunction, Request, Response } from "express";
import { z, ZodError, ZodSchema } from "zod";
import { BadRequestError } from "../utils/errors";

interface Schemas {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

/**
 * Validate `req.body`, `req.query`, `req.params` against Zod schemas.
 * On success, the parsed (and coerced) values replace the request fields.
 */
export const validate =
  (schemas: Schemas) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.body) req.body = schemas.body.parse(req.body);
      if (schemas.query) {
        const parsed = schemas.query.parse(req.query);
        Object.assign(req.query, parsed);
      }
      if (schemas.params) {
        const parsed = schemas.params.parse(req.params);
        Object.assign(req.params, parsed);
      }
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        next(
          new BadRequestError("Validation failed", err.flatten().fieldErrors)
        );
        return;
      }
      next(err);
    }
  };

export { z };
