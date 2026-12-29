import { HydratedDocument, Schema, model } from "mongoose";
import { IMessage } from "../../common/interfaces";

const messageSchema = new Schema<IMessage>(
  {
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    receiverId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: function (this: IMessage) {
        return !this.groupId;
      },
    },
    groupId: { type: Schema.Types.ObjectId, ref: "Group" },
    content: { type: String, required: true, trim: true, minlength: 1, maxlength: 2000 },
  },
  { timestamps: true },
);

messageSchema.index({ senderId: 1, receiverId: 1, createdAt: -1 });
messageSchema.index({ groupId: 1, createdAt: -1 });

export type HMessage = HydratedDocument<IMessage>;
export const MessageModel = model<IMessage>("Message", messageSchema);
