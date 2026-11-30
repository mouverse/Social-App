import { Router } from "express";
import { auth, responseFormatter, validator } from "../../common/middlewares";
import { commentService } from "./comment.service";
import * as schemas from "./comment.validation";

export const commentRouter = Router({ mergeParams: true });

commentRouter.post(
  "/",
  auth,
  validator(schemas.createCommentSchema),
  responseFormatter(async (req) => {
    const data = await commentService.create(req.validate.params.postId, req.validate.body, req.user!);
    return { status: 201, message: "Comment created", data };
  }),
);

commentRouter.get(
  "/",
  auth,
  validator(schemas.listCommentsSchema),
  responseFormatter(async (req) => ({
    message: "Comments",
    data: await commentService.list(req.validate.params.postId, req.validate.query, req.user!),
  })),
);

commentRouter.get(
  "/:commentId",
  auth,
  validator(schemas.commentIdSchema),
  responseFormatter(async (req) => ({
    message: "Comment",
    data: await commentService.get(req.validate.params, req.user!),
  })),
);

commentRouter.patch(
  "/:commentId",
  auth,
  validator(schemas.updateCommentSchema),
  responseFormatter(async (req) => ({
    message: "Comment updated",
    data: await commentService.update(req.validate.params, req.validate.body, req.user!),
  })),
);

commentRouter.delete(
  "/:commentId",
  auth,
  validator(schemas.commentIdSchema),
  responseFormatter(async (req) => {
    await commentService.delete(req.validate.params, req.user!);
    return { message: "Comment deleted" };
  }),
);
