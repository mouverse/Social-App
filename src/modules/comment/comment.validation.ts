import { z } from "zod";
import { generalFields, paginationSchema } from "../../common/utils";

const postParams = z.strictObject({ postId: generalFields.id });
const commentParams = z.strictObject({ postId: generalFields.id, commentId: generalFields.id });

export const createCommentSchema = {
  params: postParams,
  body: z.strictObject({ content: generalFields.content, parentId: generalFields.id.optional() }),
};

export const listCommentsSchema = { params: postParams, query: paginationSchema };

export const commentIdSchema = { params: commentParams };

export const updateCommentSchema = {
  params: commentParams,
  body: z.strictObject({ content: generalFields.content }),
};
