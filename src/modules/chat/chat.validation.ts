import { z } from "zod";
import { generalFields, paginationSchema } from "../../common/utils";

export const sendMessageSchema = z.strictObject({
  receiverId: generalFields.id,
  content: generalFields.message,
});

export const typingSchema = z.strictObject({ receiverId: generalFields.id });

export const chatHistorySchema = paginationSchema.extend({ userId: generalFields.id });
