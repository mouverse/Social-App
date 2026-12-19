import { z } from "zod";
import { chatHistorySchema, sendMessageSchema, typingSchema } from "../chat.validation";

export type SendMessageDto = z.infer<typeof sendMessageSchema>;
export type TypingDto = z.infer<typeof typingSchema>;
export type ChatHistoryDto = z.infer<typeof chatHistorySchema>;
