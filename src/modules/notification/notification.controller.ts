import { Router } from "express";
import { auth, responseFormatter, validator } from "../../common/middlewares";
import { notificationService } from "./notification.service";
import * as schemas from "./notification.validation";

export const notificationRouter = Router();

notificationRouter.get(
  "/",
  auth,
  validator(schemas.listNotificationsSchema),
  responseFormatter(async (req) => ({
    message: "Notifications",
    data: await notificationService.list(req.validate.query, req.user!),
  })),
);

notificationRouter.patch(
  "/seen",
  auth,
  responseFormatter(async (req) => ({
    message: "All notifications marked as seen",
    data: await notificationService.markAllSeen(req.user!),
  })),
);

notificationRouter.patch(
  "/:notificationId/seen",
  auth,
  validator(schemas.notificationIdSchema),
  responseFormatter(async (req) => ({
    message: "Notification marked as seen",
    data: await notificationService.markSeen(req.validate.params.notificationId, req.user!),
  })),
);

notificationRouter.delete(
  "/:notificationId",
  auth,
  validator(schemas.notificationIdSchema),
  responseFormatter(async (req) => {
    await notificationService.delete(req.validate.params.notificationId, req.user!);
    return { message: "Notification deleted" };
  }),
);
