import { z } from "zod";
import { generalFields, paginationSchema } from "../../common/utils";

export const sendMessageSchema = z.strictObject({
  receiverId: generalFields.id,
  content: generalFields.message,
});

export const typingSchema = z.strictObject({ receiverId: generalFields.id });

export const chatHistorySchema = paginationSchema.extend({ userId: generalFields.id });

export const privateChatSchema = {
  params: z.strictObject({ userId: generalFields.id }),
  query: paginationSchema,
};

export const createGroupSchema = z.strictObject({
  name: z.string().trim().min(2).max(60),
  members: z.array(generalFields.id).min(1).max(50),
});

export const groupIdSchema = z.strictObject({ groupId: generalFields.id });

export const listGroupsSchema = { query: paginationSchema };

export const groupMessagesSchema = { params: groupIdSchema, query: paginationSchema };

export const sendGroupMessageSchema = z.strictObject({
  groupId: generalFields.id,
  content: generalFields.message,
});
