import { BadRequestException, NotFoundException } from "../../common/exceptions";
import { userRepository } from "../../common/repositories";
import { s3Service } from "../../common/services";
import { HUser } from "../../database/models";

const LARGE_FILE_SIZE = 5 * 1024 * 1024;

class UserService {
  async updateProfileImage(file: Express.Multer.File, user: HUser) {
    const options = { file, path: `users/${user.id}/profile` };
    const profileImage =
      file.size > LARGE_FILE_SIZE ? await s3Service.uploadLargeFile(options) : await s3Service.uploadFile(options);
    const oldImage = user.profileImage;
    const updated = await userRepository.findOneAndUpdate({ _id: user._id }, { profileImage });
    if (oldImage) await s3Service.deleteFile(oldImage).catch(() => undefined);
    return { profileImage: updated?.profileImage };
  }

  async softDelete(userId: string, admin: HUser) {
    if (admin.id === userId) throw new BadRequestException("You cannot delete your own account");
    const user = await userRepository.softDelete(userId);
    if (!user) throw new NotFoundException("User not found");
    return user;
  }

  async restore(userId: string) {
    const user = await userRepository.restore(userId);
    if (!user) throw new NotFoundException("Deleted user not found");
    return user;
  }

  async hardDelete(userId: string) {
    const user = await userRepository.hardDelete(userId);
    if (!user) throw new NotFoundException("Deleted user not found");
    if (user.profileImage) await s3Service.deleteFile(user.profileImage).catch(() => undefined);
  }
}

export const userService = new UserService();
