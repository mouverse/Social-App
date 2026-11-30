import { z } from "zod";
import { Availability } from "../../common/enums";
import { generalFields, paginationSchema } from "../../common/utils";

const postParams = z.strictObject({ postId: generalFields.id });

export const createPostSchema = {
  body: z.strictObject({
    content: generalFields.content,
    availability: z.enum(Availability).optional(),
  }),
};

export const listPostsSchema = { query: paginationSchema };

export const postIdSchema = { params: postParams };

export const updatePostSchema = {
  params: postParams,
  body: z
    .strictObject({
      content: generalFields.content.optional(),
      availability: z.enum(Availability).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, "Insert data to update"),
};
