import { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { ORIGINS } from "../../config/config.service";
import { registerChatEvents, userRoom } from "./chat.gateway";
import { socketAuthentication } from "./socket.auth";

export const initGateway = (httpServer: HttpServer) => {
  const io = new Server(httpServer, { cors: ORIGINS.length ? { origin: ORIGINS } : undefined });

  io.use(socketAuthentication);

  io.on("connection", async (socket) => {
    const userId: string = socket.data.userId;
    const room = userRoom(userId);

    await socket.join(room);
    if ((await io.in(room).fetchSockets()).length === 1) socket.broadcast.emit("user_online", { userId });

    registerChatEvents(io, socket);

    socket.on("disconnect", async () => {
      if ((await io.in(room).fetchSockets()).length === 0) io.emit("user_offline", { userId });
    });
  });

  return io;
};
