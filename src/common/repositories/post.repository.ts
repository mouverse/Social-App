import { PostModel } from "../../database/models/post.model";
import { IPost } from "../interfaces";
import { BaseRepository } from "./base.repository";

class PostRepository extends BaseRepository<IPost> {
  constructor() {
    super(PostModel);
  }
}

export const postRepository = new PostRepository();
