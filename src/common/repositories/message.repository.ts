import { MessageModel } from "../../database/models/message.model";
import { IMessage } from "../interfaces";
import { BaseRepository } from "./base.repository";

class MessageRepository extends BaseRepository<IMessage> {
  constructor() {
    super(MessageModel);
  }
}

export const messageRepository = new MessageRepository();
