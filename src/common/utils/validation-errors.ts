import { ZodError } from "zod";

export const formatZodError = (error: ZodError, source: string) =>
  error.issues.map((issue) => ({ field: [source, ...issue.path].join("."), message: issue.message }));
