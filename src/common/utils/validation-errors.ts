import { ZodError } from "zod";

export const formatZodError = (error: ZodError) =>
  error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message }));
