import { CommentModel, IComment } from "../../database/models/comment.model";
import { BaseRepository } from "./base.repository";

class CommentRepository extends BaseRepository<IComment> {
  constructor() {
    super(CommentModel);
  }
}

export const commentRepository = new CommentRepository();
