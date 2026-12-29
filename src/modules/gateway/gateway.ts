import { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { HGroup } from "../../database/models";
import { ORIGINS } from "../../config/config.service";
import { chatService } from "../chat/chat.service";
import { groupRoom, registerChatEvents, userRoom } from "./chat.gateway";
import { socketAuthentication } from "./socket.auth";

let io: Server;

export const initGateway = (httpServer: HttpServer) => {
  io = new Server(httpServer, { cors: ORIGINS.length ? { origin: ORIGINS } : undefined });

  io.use(socketAuthentication);

  io.on("connection", async (socket) => {
    const userId: string = socket.data.userId;
    const room = userRoom(userId);

    await socket.join(room);
    await socket.join((await chatService.userGroupIds(userId)).map(groupRoom));
    if ((await io.in(room).fetchSockets()).length === 1) socket.broadcast.emit("user_online", { userId });

    registerChatEvents(io, socket);

    socket.on("disconnect", async () => {
      if ((await io.in(room).fetchSockets()).length === 0) io.emit("user_offline", { userId });
    });
  });

  return io;
};

export const joinGroupRoom = async (group: HGroup) => {
  if (!io) return;
  const rooms = group.members.map((member) => userRoom(member.toString()));
  io.in(rooms).socketsJoin(groupRoom(group.id));
  io.to(rooms).emit("group_created", { id: group.id, name: group.name, members: group.members.map(String) });
};
