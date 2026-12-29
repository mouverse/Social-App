import { NextFunction, Request, Response } from "express";
import { HUser } from "../../database/models/user.model";
import { Role, TokenType } from "../enums";
import { ForbiddenException, UnauthorizedException } from "../exceptions";
import { TokenPayload } from "../interfaces";
import { tokenService } from "../services/token.service";

declare global {
  namespace Express {
    interface Request {
      user?: HUser;
      token?: TokenPayload;
    }
  }
}

export const bearerToken = (req: Pick<Request, "headers">) => {
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];
  if (scheme !== "Bearer" || !token) throw new UnauthorizedException("Missing token");
  return token;
};

export const auth = async (req: Request, _res: Response, next: NextFunction) => {
  const { user, payload } = await tokenService.verifyToken(bearerToken(req), TokenType.access);
  req.user = user;
  req.token = payload;
  next();
};

export const authorization = (roles: Role[]) => (req: Request, _res: Response, next: NextFunction) => {
  if (!req.user || !roles.includes(req.user.role)) throw new ForbiddenException("Not authorized to access this resource");
  next();
};
