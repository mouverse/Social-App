import { Types } from "mongoose";

export interface IGroup {
  name: string;
  createdBy: Types.ObjectId;
  members: Types.ObjectId[];
  createdAt?: Date;
  updatedAt?: Date;
}
