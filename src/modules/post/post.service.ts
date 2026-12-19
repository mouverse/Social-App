import { NotFoundException } from "../../common/exceptions";
import { commentRepository, notificationRepository, postRepository } from "../../common/repositories";
import { PaginationDto, visiblePostFilter } from "../../common/utils";
import { HUser } from "../../database/models";
import { CreatePostDto, UpdatePostDto } from "./dto/post.dto";

const author = { path: "createdBy", select: "firstName lastName profileImage" };

class PostService {
  create(data: CreatePostDto, user: HUser) {
    return postRepository.create({ ...data, createdBy: user._id });
  }

  list({ page, limit }: PaginationDto, user: HUser) {
    return postRepository.paginate({ filter: { createdBy: user._id }, page, limit, populate: [author] });
  }

  feed({ page, limit }: PaginationDto, user: HUser) {
    return postRepository.paginate({ filter: visiblePostFilter(user._id), page, limit, populate: [author] });
  }

  async get(postId: string, user: HUser) {
    const post = await postRepository.findOne({ _id: postId, ...visiblePostFilter(user._id) }).populate(author);
    if (!post) throw new NotFoundException("Post not found");
    return post;
  }

  async update(postId: string, data: UpdatePostDto, user: HUser) {
    const post = await postRepository.findOneAndUpdate({ _id: postId, createdBy: user._id }, data);
    if (!post) throw new NotFoundException("Post not found");
    return post;
  }

  async delete(postId: string, user: HUser) {
    const { deletedCount } = await postRepository.deleteOne({ _id: postId, createdBy: user._id });
    if (!deletedCount) throw new NotFoundException("Post not found");
    await commentRepository.deleteMany({ postId });
    await notificationRepository.deleteMany({ postId });
  }
}

export const postService = new PostService();
