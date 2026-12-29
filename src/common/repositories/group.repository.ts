import { GroupModel } from "../../database/models/group.model";
import { IGroup } from "../interfaces";
import { BaseRepository } from "./base.repository";

class GroupRepository extends BaseRepository<IGroup> {
  constructor() {
    super(GroupModel);
  }
}

export const groupRepository = new GroupRepository();
