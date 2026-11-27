import bcrypt from "bcrypt";
import { SALT_ROUND } from "../../config/config.service";

export const hash = (plain: string): Promise<string> => bcrypt.hash(plain, SALT_ROUND);
export const compare = (plain: string, hashed: string): Promise<boolean> => bcrypt.compare(plain, hashed);
