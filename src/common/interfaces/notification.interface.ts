import { Types } from "mongoose";
import { NotificationType } from "../enums";

export interface INotification {
  recipientId: Types.ObjectId;
  senderId: Types.ObjectId;
  postId: Types.ObjectId;
  commentId: Types.ObjectId;
  type: NotificationType;
  isSeen: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface NotifyPayload {
  recipientId: Types.ObjectId;
  senderId: Types.ObjectId;
  postId: Types.ObjectId;
  commentId: Types.ObjectId;
  type: NotificationType;
}
