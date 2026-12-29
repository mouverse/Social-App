import { Server, Socket } from "socket.io";
import { ApplicationException } from "../../common/exceptions";
import { parseInput } from "../../common/utils";
import { chatService, serializeMessage } from "../chat/chat.service";
import { sendGroupMessageSchema, sendMessageSchema, typingSchema } from "../chat/chat.validation";

type Ack = (response: { ok: boolean; message?: string; data?: unknown }) => void;

export const userRoom = (userId: string) => `user:${userId}`;
export const groupRoom = (groupId: string) => `group:${groupId}`;

const handle =
  (socket: Socket, action: (payload: unknown) => Promise<unknown>) => async (payload: unknown, ack?: Ack) => {
    try {
      const data = await action(payload);
      if (typeof ack === "function") ack({ ok: true, data });
    } catch (error) {
      const message = error instanceof ApplicationException ? error.message : "Something went wrong";
      if (!(error instanceof ApplicationException)) console.error(error);
      if (typeof ack === "function") ack({ ok: false, message });
      else socket.emit("exception", { message });
    }
  };

export const registerChatEvents = (io: Server, socket: Socket) => {
  const userId: string = socket.data.userId;

  socket.on(
    "send_message",
    handle(socket, async (payload) => {
      const dto = parseInput(sendMessageSchema, payload, "payload");
      const message = serializeMessage(await chatService.send(userId, dto));
      io.to(userRoom(dto.receiverId)).emit("new_message", message);
      return message;
    }),
  );

  socket.on(
    "send_group_message",
    handle(socket, async (payload) => {
      const dto = parseInput(sendGroupMessageSchema, payload, "payload");
      const message = serializeMessage(await chatService.sendGroupMessage(userId, dto));
      socket.to(groupRoom(dto.groupId)).emit("new_group_message", message);
      return message;
    }),
  );

  socket.on(
    "typing",
    handle(socket, async (payload) => {
      const { receiverId } = parseInput(typingSchema, payload, "payload");
      io.to(userRoom(receiverId)).emit("user_typing", { userId });
    }),
  );
};
