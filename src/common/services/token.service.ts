import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import {
  ACCESS_TOKEN_TTL,
  ADMIN_ACCESS_TOKEN_SECRET,
  ADMIN_REFRESH_TOKEN_SECRET,
  REFRESH_TOKEN_TTL,
  USER_ACCESS_TOKEN_SECRET,
  USER_REFRESH_TOKEN_SECRET,
} from "../../config/config.service";
import { HUser } from "../../database/models/user.model";
import { Role, TokenType } from "../enums";
import { UnauthorizedException } from "../exceptions";
import { userRepository } from "../repositories/user.repository";
import { cacheService } from "./cache.service";

export type TokenPayload = { sub: string; jti: string; aud: [Role, TokenType]; iat: number; issuedAt: number };
export type LoginCredentials = { accessToken: string; refreshToken: string };

const secrets: Record<Role, Record<TokenType, string>> = {
  [Role.user]: { access: USER_ACCESS_TOKEN_SECRET, refresh: USER_REFRESH_TOKEN_SECRET },
  [Role.admin]: { access: ADMIN_ACCESS_TOKEN_SECRET, refresh: ADMIN_REFRESH_TOKEN_SECRET },
};

const revokeKey = (userId: string, jti: string) => `revoke:${userId}:${jti}`;

class TokenService {
  createLoginCredentials(user: HUser): LoginCredentials {
    const jwtid = randomUUID();
    const sign = (type: TokenType, expiresIn: number) =>
      jwt.sign({ issuedAt: Date.now() }, secrets[user.role][type], {
        subject: user.id,
        audience: [user.role, type],
        expiresIn,
        jwtid,
      });
    return {
      accessToken: sign(TokenType.access, ACCESS_TOKEN_TTL),
      refreshToken: sign(TokenType.refresh, REFRESH_TOKEN_TTL),
    };
  }

  async verifyToken(token: string, type: TokenType) {
    const invalid = new UnauthorizedException("Invalid or expired token");

    const audience = (jwt.decode(token) as TokenPayload | null)?.aud;
    const role = Array.isArray(audience) ? audience[0] : undefined;
    if (!role || !Object.values(Role).includes(role) || audience![1] !== type) throw invalid;

    let payload: TokenPayload;
    try {
      payload = jwt.verify(token, secrets[role][type], { algorithms: ["HS256"] }) as TokenPayload;
    } catch {
      throw invalid;
    }

    if (await cacheService.exists(revokeKey(payload.sub, payload.jti))) {
      throw new UnauthorizedException("Token has been revoked");
    }
    const user = await userRepository.findById(payload.sub);
    if (!user) throw new UnauthorizedException("Account no longer exists");
    if (user.changeCredentialsAt && payload.issuedAt <= user.changeCredentialsAt) {
      throw new UnauthorizedException("Token has been revoked");
    }
    return { user: user as HUser, payload };
  }

  revokeToken({ sub, jti, iat }: TokenPayload) {
    const ttl = Math.max(iat + REFRESH_TOKEN_TTL - Math.floor(Date.now() / 1000), 1);
    return cacheService.setIfAbsent(revokeKey(sub, jti), "1", ttl);
  }

  async rotateToken(refreshToken: string) {
    const { user, payload } = await this.verifyToken(refreshToken, TokenType.refresh);
    if (!(await this.revokeToken(payload))) throw new UnauthorizedException("Token has been revoked");
    return this.createLoginCredentials(user);
  }
}

export const tokenService = new TokenService();
