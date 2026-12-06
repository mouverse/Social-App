import { Types } from "mongoose";
import { Availability } from "../enums";

export interface IPost {
  content: string;
  availability: Availability;
  createdBy: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}
