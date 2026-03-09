import { User, type IUserDocument } from "../models/User.js";
import type { RequestHandler, Response } from "express";
import type { Request as CoreRequest } from "express-serve-static-core";
import ErrorResponse from "../utils/errorResponse.js";
import { asyncHandler } from "../middleware/async.js";

interface AuthRequest extends CoreRequest {
  user?: IUserDocument | null;
}

// @desc    Register user
// @route   POST /api/v1/auth/register
// @access  Public
export const registerUser: RequestHandler = asyncHandler(async (req, res) => {
  const { name, password, email, role } = req.body;

  // create user
  const user = await User.create({
    name,
    email,
    password,
    role,
  });

  sendTokenResponse(user, 200, res);
});

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
export const loginUser: RequestHandler = asyncHandler(
  async (req: AuthRequest, res, next) => {
    const { email, password } = req.body;

    // validate email & password
    if (!email || !password) {
      return next(
        new ErrorResponse(`Please provide an email and password`, 400),
      );
    }

    // check for user, select password because it is forbidden to get
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return next(new ErrorResponse(`User ${req.user?.id} not found`, 401));
    }

    // check if password matches
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return next(new ErrorResponse(`Invalid credentials`, 401));
    }

    //create token and send response
    sendTokenResponse(user, 200, res);
  },
);

// @desc    Get current logged in  user
// @route   POST /api/v1/auth/me
// @access  Private
export const getMe = asyncHandler(async (req: AuthRequest, res, next) => {
  // req coming from middleware 'Auth'
  const user = await User.findById(req.user?.id);

  if (!user) {
    return next(new ErrorResponse(`User ${req.user?.id} not found`, 401));
  }

  res.status(200).json({ sucess: true, data: user });
});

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
