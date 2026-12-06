import { Role, TokenType } from "../enums";

export interface TokenPayload {
  sub: string;
  jti: string;
  aud: [Role, TokenType];
  iat: number;
  issuedAt: number;
}

export interface LoginCredentials {
  accessToken: string;
  refreshToken: string;
}
