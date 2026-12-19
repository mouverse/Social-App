import { z } from "zod";

export const generalFields = {
  id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid id"),
  content: z.string().trim().min(5).max(5000),
  fullName: z
    .string()
    .trim()
    .max(60)
    .regex(/^\S{2,}(\s+\S{2,})+$/, "Enter your first and last name"),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z
    .string()
    .min(8)
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, "Needs a lowercase letter, an uppercase letter and a number")
    .refine((value) => Buffer.byteLength(value) <= 72, "Password is too long"),
  otp: z.string().regex(/^\d{6}$/, "Code must be 6 digits"),
  phone: z.string().regex(/^(\+20|0)1[0125]\d{8}$/, "Invalid Egyptian phone number"),
  message: z.string().trim().min(1).max(2000),
  DOB: z.coerce.date().max(new Date(), "Date of birth cannot be in the future"),
};

export const paginationSchema = z.strictObject({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type PaginationDto = z.infer<typeof paginationSchema>;
