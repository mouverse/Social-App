import { CommentModel } from "../../database/models/comment.model";
import { IComment } from "../interfaces";
import { BaseRepository } from "./base.repository";

class CommentRepository extends BaseRepository<IComment> {
  constructor() {
    super(CommentModel);
  }
}

export const commentRepository = new CommentRepository();
