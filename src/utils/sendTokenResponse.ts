import { type IUserDocument } from "../models/User.js";
import type { Response } from "express";
// Get token from model, create cookie and send response
const sendTokenResponse = (
  user: IUserDocument,
  statusCode: number,
  res: Response,
): void => {
  // create token
  const token = user.getSignedJwtToken();

  const options = {
    expires: new Date(
      Date.now() + Number(process.env.JWT_COOKIE_EXPIRE) * 24 * 60 * 60 * 1000,
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  };

  res
    .status(statusCode)
    .cookie("token", token, options)
    .json({ success: true, token });
};

export default sendTokenResponse;
