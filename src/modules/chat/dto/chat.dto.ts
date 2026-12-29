import { z } from "zod";
import {
  chatHistorySchema,
  createGroupSchema,
  groupIdSchema,
  sendGroupMessageSchema,
  sendMessageSchema,
  typingSchema,
} from "../chat.validation";
import { PaginationDto } from "../../../common/utils";

export type SendMessageDto = z.infer<typeof sendMessageSchema>;
export type TypingDto = z.infer<typeof typingSchema>;
export type ChatHistoryDto = z.infer<typeof chatHistorySchema>;
export type CreateGroupDto = z.infer<typeof createGroupSchema>;
export type GroupIdDto = z.infer<typeof groupIdSchema>;
export type GroupMessagesDto = GroupIdDto & PaginationDto;
export type SendGroupMessageDto = z.infer<typeof sendGroupMessageSchema>;
