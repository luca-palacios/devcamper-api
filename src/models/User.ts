import { Schema, model, type HydratedDocument, type Model } from "mongoose";
import * as argon2 from "argon2";
import jwt, { type Secret } from "jsonwebtoken";
import crypto from "crypto";

interface IUser {
  id: string;
  name: string;
  email: string;
  role: string;
  password: string;
  resetPasswordToken: string | undefined;
  resetPasswordExpire: Date | undefined;
  createdAt: Date;
}

interface IUserMethods {
  getSignedJwtToken(): string; // type for the function return
  matchPassword(enteredPassword: string): Promise<boolean>;
  getResetPasswordToken(): string;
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
  // verify if password changed before saving password to database
  if (!this.isModified("password")) return;

  try {
    this.password = await argon2.hash(this.password);
  } catch (err) {
    console.error(err);
  }
});

// create token with 'secret' variable and expiration date
UserSchema.methods.getSignedJwtToken = function () {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET as Secret, {
    expiresIn: process.env.JWT_EXPIRE as any,
  });
};

// match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function (enteredPassword: string) {
  return await argon2.verify(this.password, enteredPassword);
};

// generate and hash password token
UserSchema.methods.getResetPasswordToken = function () {
  //generate random token
  const resetToken = crypto.randomBytes(20).toString("hex");
  console.log(resetToken);

  // hash token and save it in database field
  this.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  // set expiration date to 10 minutes
  this.resetPasswordExpire = new Date(Date.now() + 10 * 60 * 1000);

  return resetToken; // to send via email
};

const User = model<IUser, Model<IUser, {}, IUserMethods>>("User", UserSchema);

export { User, type IUserDocument };
