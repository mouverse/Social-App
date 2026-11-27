import { Router } from "express";
import { auth, bearerToken, responseFormatter, validator } from "../../common/middlewares";
import { authService } from "./auth.service";
import * as schemas from "./auth.validation";

export const authRouter = Router();

authRouter.post(
  "/signup",
  validator(schemas.signupSchema),
  responseFormatter(async (req) => {
    const data = await authService.signup(req.body);
    return { status: 201, message: "Account created, check your email for the code", data };
  }),
);

authRouter.post(
  "/confirm-email",
  validator(schemas.confirmEmailSchema),
  responseFormatter(async (req) => {
    await authService.confirmEmail(req.body);
    return { message: "Email confirmed" };
  }),
);

authRouter.patch(
  "/resend-otp",
  validator(schemas.emailSchema),
  responseFormatter(async (req) => {
    await authService.resendOtp(req.body.email);
    return { message: "If the account needs confirmation, a code was sent" };
  }),
);

authRouter.post(
  "/login",
  validator(schemas.loginSchema),
  responseFormatter(async (req) => ({ message: "Logged in", data: await authService.login(req.body) })),
);

authRouter.post(
  "/login/gmail",
  validator(schemas.googleSchema),
  responseFormatter(async (req) => {
    const { status, credentials } = await authService.loginWithGoogle(req.body.idToken);
    return { status, message: status === 201 ? "Account created" : "Logged in", data: credentials };
  }),
);

authRouter.get(
  "/rotate-token",
  responseFormatter(async (req) => ({
    message: "Token rotated",
    data: await authService.rotateToken(bearerToken(req)),
  })),
);

authRouter.post(
  "/logout",
  auth,
  validator(schemas.logoutSchema),
  responseFormatter(async (req) => {
    await authService.logout(req.user!, req.token!, req.body.type);
    return { message: "Logged out" };
  }),
);

authRouter.post(
  "/forgot-password",
  validator(schemas.emailSchema),
  responseFormatter(async (req) => {
    await authService.forgotPassword(req.body.email);
    return { message: "If the account exists, a code was sent" };
  }),
);

authRouter.patch(
  "/reset-password",
  validator(schemas.resetPasswordSchema),
  responseFormatter(async (req) => {
    await authService.resetPassword(req.body);
    return { message: "Password changed, log in again" };
  }),
);
