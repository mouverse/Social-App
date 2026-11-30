import { z } from "zod";
import { commentIdSchema, createCommentSchema, updateCommentSchema } from "../comment.validation";

export type CommentParamsDto = z.infer<typeof commentIdSchema.params>;
export type CreateCommentDto = z.infer<typeof createCommentSchema.body>;
export type UpdateCommentDto = z.infer<typeof updateCommentSchema.body>;
