import { HydratedDocument, Schema, model } from "mongoose";
import { IComment } from "../../common/interfaces";

const commentSchema = new Schema<IComment>(
  {
    content: { type: String, required: true, trim: true, minlength: 5, maxlength: 5000 },
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true, index: true },
    parentId: { type: Schema.Types.ObjectId, ref: "Comment", default: null, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } },
);

commentSchema.virtual("replies", { ref: "Comment", localField: "_id", foreignField: "parentId" });

export type HComment = HydratedDocument<IComment>;
export const CommentModel = model<IComment>("Comment", commentSchema);
