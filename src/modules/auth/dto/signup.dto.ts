import { z } from "zod";
import { confirmEmailSchema, loginSchema, resetPasswordSchema, signupSchema } from "../auth.validation";

export type SignupDto = z.infer<typeof signupSchema>;
export type ConfirmEmailDto = z.infer<typeof confirmEmailSchema>;
export type LoginDto = z.infer<typeof loginSchema>;
export type ResetPasswordDto = z.infer<typeof resetPasswordSchema>;
