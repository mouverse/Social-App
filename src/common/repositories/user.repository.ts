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
  softDelete(id: string) {
    return this.model.findOneAndUpdate({ _id: id }, { deletedAt: new Date() }, { returnDocument: "after" });
  }
  restore(id: string) {
    return this.model.findOneAndUpdate(
      { _id: id, deletedAt: { $exists: true } },
      { $unset: { deletedAt: 1 } },
      { returnDocument: "after", paranoid: false },
    );
  }
  hardDelete(id: string) {
    return this.model.findOneAndDelete({ _id: id, deletedAt: { $exists: true } }, { paranoid: false });
  }
}

export const userRepository = new UserRepository();
