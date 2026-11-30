import { Router } from "express";
import { auth, responseFormatter, validator } from "../../common/middlewares";
import { commentRouter } from "../comment/comment.controller";
import { postService } from "./post.service";
import * as schemas from "./post.validation";

export const postRouter = Router();

postRouter.use("/:postId/comment", commentRouter);

postRouter.post(
  "/",
  auth,
  validator(schemas.createPostSchema),
  responseFormatter(async (req) => {
    const data = await postService.create(req.validate.body, req.user!);
    return { status: 201, message: "Post created", data };
  }),
);

postRouter.get(
  "/",
  auth,
  validator(schemas.listPostsSchema),
  responseFormatter(async (req) => ({
    message: "Posts",
    data: await postService.list(req.validate.query, req.user!),
  })),
);

postRouter.get(
  "/:postId",
  auth,
  validator(schemas.postIdSchema),
  responseFormatter(async (req) => ({
    message: "Post",
    data: await postService.get(req.validate.params.postId, req.user!),
  })),
);

postRouter.patch(
  "/:postId",
  auth,
  validator(schemas.updatePostSchema),
  responseFormatter(async (req) => ({
    message: "Post updated",
    data: await postService.update(req.validate.params.postId, req.validate.body, req.user!),
  })),
);

postRouter.delete(
  "/:postId",
  auth,
  validator(schemas.postIdSchema),
  responseFormatter(async (req) => {
    await postService.delete(req.validate.params.postId, req.user!);
    return { message: "Post deleted" };
  }),
);
