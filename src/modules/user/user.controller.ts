import { Router } from "express";
import { Role } from "../../common/enums";
import { auth, authorization, responseFormatter, uploadImage, validator } from "../../common/middlewares";
import { userService } from "./user.service";
import * as schemas from "./user.validation";

export const userRouter = Router();

userRouter.patch(
  "/profile-image",
  auth,
  uploadImage,
  responseFormatter(async (req) => ({
    message: "Profile image updated",
    data: await userService.updateProfileImage(req.file!, req.user!),
  })),
);

userRouter.delete(
  "/:userId/soft-delete",
  auth,
  authorization([Role.admin]),
  validator({ params: schemas.userIdSchema }),
  responseFormatter(async (req) => {
    await userService.softDelete(req.validate.params.userId, req.user!);
    return { message: "User deleted" };
  }),
);

userRouter.patch(
  "/:userId/restore",
  auth,
  authorization([Role.admin]),
  validator({ params: schemas.userIdSchema }),
  responseFormatter(async (req) => ({
    message: "User restored",
    data: await userService.restore(req.validate.params.userId),
  })),
);

userRouter.delete(
  "/:userId/hard-delete",
  auth,
  authorization([Role.admin]),
  validator({ params: schemas.userIdSchema }),
  responseFormatter(async (req) => {
    await userService.hardDelete(req.validate.params.userId);
    return { message: "User permanently deleted" };
  }),
);
