import { NotFoundException } from "../../common/exceptions";
import { commentRepository, postRepository } from "../../common/repositories";
import { PaginationDto, visiblePostFilter } from "../../common/utils";
import { HUser } from "../../database/models";
import { CommentParamsDto, CreateCommentDto, UpdateCommentDto } from "./dto/comment.dto";

const author = { path: "createdBy", select: "firstName lastName profileImage" };

class CommentService {
  private async findPost(postId: string, user: HUser) {
    const post = await postRepository.findOne({ _id: postId, ...visiblePostFilter(user._id) });
    if (!post) throw new NotFoundException("Post not found");
    return post;
  }

  async create(postId: string, data: CreateCommentDto, user: HUser) {
    const post = await this.findPost(postId, user);
    return commentRepository.create({ ...data, postId: post._id, createdBy: user._id });
  }

  async list(postId: string, { page, limit }: PaginationDto, user: HUser) {
    await this.findPost(postId, user);
    return commentRepository.paginate({ filter: { postId }, page, limit, populate: author });
  }

  async get({ postId, commentId }: CommentParamsDto, user: HUser) {
    await this.findPost(postId, user);
    const comment = await commentRepository.findOne({ _id: commentId, postId }).populate(author);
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
    const isPostOwner = post.createdBy.equals(user._id);
    const { deletedCount } = await commentRepository.deleteOne({
      _id: commentId,
      postId,
      ...(isPostOwner ? {} : { createdBy: user._id }),
    });
    if (!deletedCount) throw new NotFoundException("Comment not found");
  }
}

export const commentService = new CommentService();
