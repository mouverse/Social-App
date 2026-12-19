import { z, ZodType } from "zod";
import { BadRequestException } from "../exceptions";
import { formatZodError } from "./validation-errors";

export const parseInput = <T extends ZodType>(schema: T, data: unknown, source: string): z.infer<T> => {
  const result = schema.safeParse(data);
  if (!result.success) throw new BadRequestException("Validation error", formatZodError(result.error, source));
  return result.data;
};
