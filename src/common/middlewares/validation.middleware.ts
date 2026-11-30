import { NextFunction, Request, Response } from "express";
import { ZodType } from "zod";
import { BadRequestException } from "../exceptions";
import { formatZodError } from "../utils/validation-errors";

declare global {
  namespace Express {
    interface Request {
      validate?: any;
    }
  }
}

type Source = "body" | "params" | "query";

export const validator =
  (schemas: Partial<Record<Source, ZodType>>) => (req: Request, _res: Response, next: NextFunction) => {
    const data: Partial<Record<Source, unknown>> = {};
    const errors: ReturnType<typeof formatZodError> = [];

    for (const [source, schema] of Object.entries(schemas) as [Source, ZodType][]) {
      const result = schema.safeParse(req[source] ?? {});
      if (result.success) data[source] = result.data;
      else errors.push(...formatZodError(result.error, source));
    }

    if (errors.length) throw new BadRequestException("Validation error", errors);
    req.validate = data;
    next();
  };
