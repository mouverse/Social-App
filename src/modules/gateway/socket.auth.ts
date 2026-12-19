import { Socket } from "socket.io";
import { TokenType } from "../../common/enums";
import { UnauthorizedException } from "../../common/exceptions";
import { tokenService } from "../../common/services";

export const socketAuthentication = async (socket: Socket, next: (error?: Error) => void) => {
  try {
    const token = socket.handshake.auth?.token;
    if (typeof token !== "string" || !token) throw new UnauthorizedException("Missing token");
    const { user } = await tokenService.verifyToken(token, TokenType.access);
    socket.data.userId = user.id;
    next();
  } catch {
    next(new Error("Unauthorized"));
  }
};
