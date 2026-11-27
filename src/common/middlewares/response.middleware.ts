import { NextFunction, Request, Response } from "express";

export type ApiResponse = { status?: number; message: string; data?: unknown };

export const responseFormatter =
  (handler: (req: Request, res: Response, next: NextFunction) => Promise<ApiResponse>) =>
  async (req: Request, res: Response, next: NextFunction) => {
    const { status = 200, message, data } = await handler(req, res, next);
    res.status(status).json({ message, data });
  };
