import type { Response } from "express";

interface Meta {
  page?: number;
  pageSize?: number;
  total?: number;
  totalPages?: number;
}

export const ok = <T>(res: Response, data: T, meta?: Meta) =>
  res.status(200).json({ success: true, data, meta });

export const created = <T>(res: Response, data: T) =>
  res.status(201).json({ success: true, data });

export const noContent = (res: Response) => res.status(204).send();
