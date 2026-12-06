import { NotFoundException } from "../../common/exceptions";
import { NotifyPayload } from "../../common/interfaces";
import { notificationRepository } from "../../common/repositories";
import { PaginationDto } from "../../common/utils";
import { HUser } from "../../database/models";

const populate = [
  { path: "senderId", select: "firstName lastName profileImage" },
  { path: "commentId", select: "content parentId" },
];

class NotificationService {
  async notify(data: NotifyPayload) {
    if (data.recipientId.equals(data.senderId)) return;
    await notificationRepository.create(data);
  }

  async list({ page, limit }: PaginationDto, user: HUser) {
    const filter = { recipientId: user._id };
    const [result, unseenCount] = await Promise.all([
      notificationRepository.paginate({ filter, page, limit, populate }),
      notificationRepository.countDocuments({ ...filter, isSeen: false }),
    ]);
    return { ...result, unseenCount };
  }

  async markSeen(notificationId: string, user: HUser) {
    const notification = await notificationRepository.findOneAndUpdate(
      { _id: notificationId, recipientId: user._id },
      { isSeen: true },
    );
    if (!notification) throw new NotFoundException("Notification not found");
    return notification;
  }

  async markAllSeen(user: HUser) {
    const { modifiedCount } = await notificationRepository.updateMany(
      { recipientId: user._id, isSeen: false },
      { isSeen: true },
    );
    return { modifiedCount };
  }

  async delete(notificationId: string, user: HUser) {
    const { deletedCount } = await notificationRepository.deleteOne({ _id: notificationId, recipientId: user._id });
    if (!deletedCount) throw new NotFoundException("Notification not found");
  }
}

export const notificationService = new NotificationService();
