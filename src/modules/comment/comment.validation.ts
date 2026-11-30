import { z } from "zod";
import { generalFields, paginationSchema } from "../../common/utils";

const postParams = z.strictObject({ postId: generalFields.id });
const commentParams = z.strictObject({ postId: generalFields.id, commentId: generalFields.id });
const commentBody = z.strictObject({ content: generalFields.content });

export const createCommentSchema = { params: postParams, body: commentBody };

export const listCommentsSchema = { params: postParams, query: paginationSchema };

export const commentIdSchema = { params: commentParams };

export const updateCommentSchema = { params: commentParams, body: commentBody };
