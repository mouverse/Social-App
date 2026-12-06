import { HydratedDocument, Schema, model } from "mongoose";
import { NotificationType } from "../../common/enums";
import { INotification } from "../../common/interfaces";

const notificationSchema = new Schema<INotification>(
  {
    recipientId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true, index: true },
    commentId: { type: Schema.Types.ObjectId, ref: "Comment", required: true, index: true },
    type: { type: String, enum: Object.values(NotificationType), required: true },
    isSeen: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export type HNotification = HydratedDocument<INotification>;
export const NotificationModel = model<INotification>("Notification", notificationSchema);
