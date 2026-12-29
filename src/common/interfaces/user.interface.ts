import { Gender, Provider, Role } from "../enums";

export interface IUser {
  firstName: string;
  lastName: string;
  fullName?: string;
  email: string;
  password?: string;
  DOB?: Date;
  gender?: Gender;
  phone?: string;
  profileImage?: string;
  provider: Provider;
  role: Role;
  confirmEmail: boolean;
  changeCredentialsAt?: number;
  deletedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}
