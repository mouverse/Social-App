import { z } from "zod";
import { Gender, LogoutType } from "../../common/enums";
import { generalFields } from "../../common/utils";

const passwordsMatch = (data: { password: string; confirmPassword: string }) =>
  data.password === data.confirmPassword;
const mismatch = { message: "Passwords do not match", path: ["confirmPassword"] };

export const signupSchema = z
  .strictObject({
    fullName: generalFields.fullName,
    email: generalFields.email,
    password: generalFields.password,
    confirmPassword: z.string(),
    gender: z.enum(Gender).optional(),
    phone: generalFields.phone.optional(),
    DOB: generalFields.DOB.optional(),
  })
  .refine(passwordsMatch, mismatch);

export const emailSchema = z.strictObject({ email: generalFields.email });

export const confirmEmailSchema = z.strictObject({
  email: generalFields.email,
  otp: generalFields.otp,
});

export const loginSchema = z.strictObject({
  email: generalFields.email,
  password: z.string().min(1).max(72),
});

export const googleSchema = z.strictObject({ idToken: z.string().min(1) });

export const logoutSchema = z.strictObject({ type: z.enum(LogoutType).default(LogoutType.device) });

export const resetPasswordSchema = z
  .strictObject({
    email: generalFields.email,
    otp: generalFields.otp,
    password: generalFields.password,
    confirmPassword: z.string(),
  })
  .refine(passwordsMatch, mismatch);
