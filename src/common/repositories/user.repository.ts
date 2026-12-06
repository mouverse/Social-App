import { IUser } from "../interfaces";
import { UserModel } from "../../database/models/user.model";
import { BaseRepository } from "./base.repository";

class UserRepository extends BaseRepository<IUser> {
  constructor() {
    super(UserModel);
  }

  findByEmail(email: string) {
    return this.model.findOne({ email });
  }
  findByEmailWithPassword(email: string) {
    return this.model.findOne({ email }).select("+password");
  }
  confirmByEmail(email: string) {
    return this.model.updateOne({ email }, { confirmEmail: true });
  }
}

export const userRepository = new UserRepository();
