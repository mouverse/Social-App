import { Types } from "mongoose";

export interface IMessage {
  senderId: Types.ObjectId;
  receiverId?: Types.ObjectId;
  groupId?: Types.ObjectId;
  content: string;
  createdAt?: Date;
  updatedAt?: Date;
}
