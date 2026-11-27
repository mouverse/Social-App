import { HydratedDocument, Schema, model } from "mongoose";
import { Gender, Provider, Role } from "../../common/enums";
import { encrypt } from "../../common/security/encryption";
import { hash } from "../../common/security/hash";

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
  createdAt?: Date;
  updatedAt?: Date;
}

const userSchema = new Schema<IUser>(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: {
      type: String,
      select: false,
      required: function (this: IUser) {
        return this.provider === Provider.system;
      },
    },
    DOB: { type: Date },
    gender: { type: String, enum: Object.values(Gender) },
    phone: { type: String },
    profileImage: { type: String },
    provider: { type: String, enum: Object.values(Provider), default: Provider.system },
    role: { type: String, enum: Object.values(Role), default: Role.user },
    confirmEmail: { type: Boolean, default: false },
    changeCredentialsAt: { type: Number },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } },
);

userSchema
  .virtual("fullName")
  .set(function (this: IUser, value: string) {
    const [firstName, ...rest] = value.trim().split(/\s+/);
    this.firstName = firstName;
    this.lastName = rest.join(" ");
  })
  .get(function (this: IUser) {
    return `${this.firstName} ${this.lastName}`;
  });

userSchema.pre("save", async function () {
  if (this.password && this.isModified("password")) this.password = await hash(this.password);
  if (this.phone && this.isModified("phone")) this.phone = encrypt(this.phone);
});

export type HUser = HydratedDocument<IUser>;
export const UserModel = model<IUser>("User", userSchema);
