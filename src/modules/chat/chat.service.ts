import { Types } from "mongoose";
import { BadRequestException, NotFoundException } from "../../common/exceptions";
import { messageRepository, userRepository } from "../../common/repositories";
import { HMessage } from "../../database/models";
import { ChatHistoryDto, SendMessageDto } from "./dto/chat.dto";

export const serializeMessage = (message: HMessage) => ({
  id: message.id,
  senderId: message.senderId.toString(),
  receiverId: message.receiverId.toString(),
  content: message.content,
  createdAt: message.createdAt,
});

class ChatService {
  private async findReceiver(receiverId: string) {
    const receiver = await userRepository.findById(receiverId);
    if (!receiver) throw new NotFoundException("User not found");
    return receiver;
  }

  async send(senderId: string, { receiverId, content }: SendMessageDto) {
    if (senderId === receiverId) throw new BadRequestException("You cannot message yourself");
    await this.findReceiver(receiverId);
    return messageRepository.create({
      senderId: new Types.ObjectId(senderId),
      receiverId: new Types.ObjectId(receiverId),
      content,
    });
  }

  async history(userId: string, { userId: otherId, page, limit }: ChatHistoryDto) {
    await this.findReceiver(otherId);
    const me = new Types.ObjectId(userId);
    const other = new Types.ObjectId(otherId);
    return messageRepository.paginate({
      filter: {
        $or: [
          { senderId: me, receiverId: other },
          { senderId: other, receiverId: me },
        ],
      },
      page,
      limit,
    });
  }
}

export const chatService = new ChatService();
