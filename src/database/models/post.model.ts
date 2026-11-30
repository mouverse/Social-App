import { HydratedDocument, Schema, Types, model } from "mongoose";
import { Availability } from "../../common/enums";

export interface IPost {
  content: string;
  availability: Availability;
  createdBy: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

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
