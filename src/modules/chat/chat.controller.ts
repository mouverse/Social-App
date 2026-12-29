import { Router } from "express";
import { auth, responseFormatter, validator } from "../../common/middlewares";
import { joinGroupRoom } from "../gateway/gateway";
import { chatService } from "./chat.service";
import * as schemas from "./chat.validation";

export const chatRouter = Router();

chatRouter.post(
  "/group",
  auth,
  validator({ body: schemas.createGroupSchema }),
  responseFormatter(async (req) => {
    const group = await chatService.createGroup(req.user!.id, req.validate.body);
    await joinGroupRoom(group);
    return { status: 201, message: "Group created", data: group };
  }),
);

chatRouter.get(
  "/group",
  auth,
  validator(schemas.listGroupsSchema),
  responseFormatter(async (req) => ({
    message: "Groups",
    data: await chatService.listGroups(req.user!.id, req.validate.query),
  })),
);

chatRouter.get(
  "/group/:groupId",
  auth,
  validator(schemas.groupMessagesSchema),
  responseFormatter(async (req) => ({
    message: "Group messages",
    data: await chatService.groupMessages(req.user!.id, { ...req.validate.params, ...req.validate.query }),
  })),
);

chatRouter.get(
  "/:userId",
  auth,
  validator(schemas.privateChatSchema),
  responseFormatter(async (req) => ({
    message: "Chat",
    data: await chatService.history(req.user!.id, { ...req.validate.params, ...req.validate.query }),
  })),
);
