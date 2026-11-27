import mongoose from "mongoose";
import { DB_URI } from "../config/config.service";

export const connectDB = async () => {
  await mongoose.connect(DB_URI, { serverSelectionTimeoutMS: 5000 });
  await mongoose.syncIndexes();
  console.log("DB connected");
};
