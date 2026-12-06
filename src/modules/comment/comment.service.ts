import { Types } from "mongoose";
import { NotificationType } from "../../common/enums";
import { NotFoundException } from "../../common/exceptions";
import { commentRepository, notificationRepository, postRepository } from "../../common/repositories";
import { PaginationDto, visiblePostFilter } from "../../common/utils";
import { HUser } from "../../database/models";
import { notificationService } from "../notification/notification.service";
import { CommentParamsDto, CreateCommentDto, UpdateCommentDto } from "./dto/comment.dto";

const author = { path: "createdBy", select: "firstName lastName profileImage" };
const replies = { path: "replies", options: { sort: { createdAt: 1 } }, populate: [author] };

class CommentService {
  private async findPost(postId: string, user: HUser) {
    const post = await postRepository.findOne({ _id: postId, ...visiblePostFilter(user._id) });
    if (!post) throw new NotFoundException("Post not found");
    return post;
  }

  async create(postId: string, { content, parentId }: CreateCommentDto, user: HUser) {
    const post = await this.findPost(postId, user);
    let recipientId = post.createdBy;

    if (parentId) {
      const parent = await commentRepository.findOne({ _id: parentId, postId, parentId: null });
      if (!parent) throw new NotFoundException("Comment not found");
      recipientId = parent.createdBy;
    }

    const comment = await commentRepository.create({
      content,
      postId: post._id,
      parentId: parentId ? new Types.ObjectId(parentId) : null,
      createdBy: user._id,
    });
    await notificationService.notify({
      recipientId,
      senderId: user._id,
      postId: post._id,
      commentId: comment._id,
      type: parentId ? NotificationType.reply : NotificationType.comment,
    });
    return comment;
  }

  async list(postId: string, { page, limit }: PaginationDto, user: HUser) {
    await this.findPost(postId, user);
    return commentRepository.paginate({
      filter: { postId, parentId: null },
      page,
      limit,
      populate: [author, replies],
    });
  }

  async get({ postId, commentId }: CommentParamsDto, user: HUser) {
    await this.findPost(postId, user);
    const comment = await commentRepository.findOne({ _id: commentId, postId }).populate([author, replies]);
    if (!comment) throw new NotFoundException("Comment not found");
    return comment;
  }

  async update({ postId, commentId }: CommentParamsDto, data: UpdateCommentDto, user: HUser) {
    await this.findPost(postId, user);
    const comment = await commentRepository.findOneAndUpdate({ _id: commentId, postId, createdBy: user._id }, data);
    if (!comment) throw new NotFoundException("Comment not found");
    return comment;
  }

  async delete({ postId, commentId }: CommentParamsDto, user: HUser) {
    const post = await this.findPost(postId, user);
    const comment = await commentRepository.findOne({ _id: commentId, postId });
    const allowed = comment && (comment.createdBy.equals(user._id) || post.createdBy.equals(user._id));
    if (!comment || !allowed) throw new NotFoundException("Comment not found");

    const children = await commentRepository.find({ parentId: comment._id }).select("_id");
    const ids = [comment._id, ...children.map((child) => child._id)];
    await commentRepository.deleteMany({ _id: { $in: ids } });
    await notificationRepository.deleteMany({ commentId: { $in: ids } });
  }
}

export const commentService = new CommentService();
