import { NextFunction, Request, Response } from "express";
import { ZodType } from "zod";
import { BadRequestException } from "../exceptions";
import { formatZodError } from "../utils/validation-errors";

export const validator = (schema: ZodType) => (req: Request, _res: Response, next: NextFunction) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) throw new BadRequestException("Validation error", formatZodError(result.error));
  req.body = result.data;
  next();
};
