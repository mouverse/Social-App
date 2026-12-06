import { NotificationModel } from "../../database/models/notification.model";
import { INotification } from "../interfaces";
import { BaseRepository } from "./base.repository";

class NotificationRepository extends BaseRepository<INotification> {
  constructor() {
    super(NotificationModel);
  }
}

export const notificationRepository = new NotificationRepository();
