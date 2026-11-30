import { HydratedDocument, Schema, Types, model } from "mongoose";

export interface IComment {
  content: string;
  postId: Types.ObjectId;
  createdBy: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const commentSchema = new Schema<IComment>(
  {
    content: { type: String, required: true, trim: true, minlength: 5, maxlength: 5000 },
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

export type HComment = HydratedDocument<IComment>;
export const CommentModel = model<IComment>("Comment", commentSchema);
