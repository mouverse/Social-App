import { HydratedDocument, Schema, model } from "mongoose";
import { IGroup } from "../../common/interfaces";

const groupSchema = new Schema<IGroup>(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    members: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
  },
  { timestamps: true },
);

groupSchema.index({ members: 1, updatedAt: -1 });

export type HGroup = HydratedDocument<IGroup>;
export const GroupModel = model<IGroup>("Group", groupSchema);
