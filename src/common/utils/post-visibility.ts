import { Types } from "mongoose";
import { Availability } from "../enums";

export const visiblePostFilter = (userId: Types.ObjectId) => ({
  $or: [{ availability: Availability.public }, { createdBy: userId }],
});
