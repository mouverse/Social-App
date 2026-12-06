import { HydratedDocument, Schema, model } from "mongoose";
import { Availability } from "../../common/enums";
import { IPost } from "../../common/interfaces";

const postSchema = new Schema<IPost>(
  {
    content: { type: String, required: true, trim: true, minlength: 5, maxlength: 5000 },
    availability: { type: String, enum: Object.values(Availability), default: Availability.public },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true },
);

export type HPost = HydratedDocument<IPost>;
export const PostModel = model<IPost>("Post", postSchema);
