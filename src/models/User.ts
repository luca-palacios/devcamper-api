import { Schema, model, type HydratedDocument, type Model } from "mongoose";
import * as argon2 from "argon2";
import jwt, { type Secret } from "jsonwebtoken";

interface IUser {
  id: string;
  name: string;
  email: string;
  role: string;
  password: string;
  resetPasswordToken: string;
  resetPasswordExpire: Date;
  createdAt: Date;
}

interface IUserMethods {
  getSignedJwtToken(): string; // type for the function return
  matchPassword(enteredPassword: string): Promise<boolean>;
}

type IUserDocument = HydratedDocument<IUser, IUserMethods>;

const UserSchema = new Schema<
  IUser,
  Model<IUser, {}, IUserMethods>,
  IUserMethods
>({
  name: {
    type: String,
    required: [true, "Add a name please"],
  },
  email: {
    type: String,
    required: [true, "Add an email please"],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      "Please add a valid email",
    ],
  },
  role: {
    type: String,
    enum: ["user", "publisher", "admin"],
    default: "user",
  },
  password: {
    type: String,
    required: [true, "Add a password please"],
    minlength: 6,
    select: false, // forbid selection during a request
  },
  resetPasswordToken: String,
  resetPasswordExpire: Date,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// encrypt password using bcrypt
UserSchema.pre("save", async function () {
  this.password = await argon2.hash(this.password);
});

// create token
UserSchema.methods.getSignedJwtToken = function () {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET as Secret, {
    expiresIn: process.env.JWT_EXPIRE as any,
  });
};

// match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function (enteredPassword: string) {
  return await argon2.verify(this.password, enteredPassword);
};

const User = model<IUser, Model<IUser, {}, IUserMethods>>("User", UserSchema);

export { User, type IUserDocument };
