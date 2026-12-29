import { Types } from "mongoose";
import { BadRequestException, NotFoundException } from "../../common/exceptions";
import { groupRepository, messageRepository, userRepository } from "../../common/repositories";
import { PaginationDto } from "../../common/utils";
import { HMessage } from "../../database/models";
import { ChatHistoryDto, CreateGroupDto, GroupMessagesDto, SendGroupMessageDto, SendMessageDto } from "./dto/chat.dto";

const sender = { path: "senderId", select: "firstName lastName profileImage" };

export const serializeMessage = (message: HMessage) => ({
  id: message.id,
  senderId: message.senderId.toString(),
  receiverId: message.receiverId?.toString(),
  groupId: message.groupId?.toString(),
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

  async createGroup(userId: string, { name, members }: CreateGroupDto) {
    const ids = [...new Set([...members, userId])];
    if (ids.length < 2) throw new BadRequestException("A group needs at least one other member");
    if ((await userRepository.countDocuments({ _id: { $in: ids } })) !== ids.length) {
      throw new NotFoundException("Some users were not found");
    }
    return groupRepository.create({
      name,
      createdBy: new Types.ObjectId(userId),
      members: ids.map((id) => new Types.ObjectId(id)),
    });
  }

  listGroups(userId: string, { page, limit }: PaginationDto) {
    return groupRepository.paginate({ filter: { members: new Types.ObjectId(userId) }, page, limit });
  }

  async userGroupIds(userId: string) {
    const groups = await groupRepository.find({ members: new Types.ObjectId(userId) }).select("_id");
    return groups.map((group) => group.id as string);
  }

  private async findMemberGroup(groupId: string, userId: string) {
    const group = await groupRepository.findOne({ _id: groupId, members: new Types.ObjectId(userId) });
    if (!group) throw new NotFoundException("Group not found");
    return group;
  }

  async groupMessages(userId: string, { groupId, page, limit }: GroupMessagesDto) {
    await this.findMemberGroup(groupId, userId);
    return messageRepository.paginate({ filter: { groupId: new Types.ObjectId(groupId) }, page, limit, populate: [sender] });
  }

  async sendGroupMessage(senderId: string, { groupId, content }: SendGroupMessageDto) {
    await this.findMemberGroup(groupId, senderId);
    return messageRepository.create({
      senderId: new Types.ObjectId(senderId),
      groupId: new Types.ObjectId(groupId),
      content,
    });
  }
}

export const chatService = new ChatService();
