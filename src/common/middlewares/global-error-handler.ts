import { NextFunction, Request, Response } from "express";
import { NODE_ENV } from "../../config/config.service";
import { ApplicationException } from "../exceptions";

export const globalErrorHandler = (error: any, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof ApplicationException) {
    return res.status(error.statusCode).json({ message: error.message, details: error.details });
  }
  if (error?.code === 11000) return res.status(409).json({ message: "Already exists" });
  if (error?.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: "Invalid request body" });
  }
  console.error(error);
  return res.status(500).json({
    message: "Something went wrong",
    ...(NODE_ENV === "development" ? { error: error?.message } : {}),
  });
};
