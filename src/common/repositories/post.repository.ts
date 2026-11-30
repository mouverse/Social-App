import { IPost, PostModel } from "../../database/models/post.model";
import { BaseRepository } from "./base.repository";

class PostRepository extends BaseRepository<IPost> {
  constructor() {
    super(PostModel);
  }
}

export const postRepository = new PostRepository();
