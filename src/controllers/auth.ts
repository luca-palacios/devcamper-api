import { User } from "../models/User.js";
import type { RequestHandler } from "express";
import ErrorResponse from "../utils/errorResponse.js";
import { asyncHandler } from "../middleware/async.js";
import type { AuthRequest } from "../types/auth-request.js";
import sendTokenResponse from "../utils/sendTokenResponse.js";
import sendEmail from "../utils/sendEmail.js";
import crypto, { type BinaryLike } from "crypto";
import z, { ZodError } from "zod";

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

// @desc    Log user in
// @route   POST /api/v1/auth/login
// @access  Public
export const loginUser: RequestHandler = asyncHandler(
  async (req: AuthRequest, res, next) => {
    // using zod to sanitize entry data
    // avoid malicious requests: NoSQL injections
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
      return next(new ErrorResponse("Invalid email or password", 400));
    }

    const { email, password } = result.data;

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

// @desc    Log user out
// @route   POST /api/v1/auth/logout
// @access  Private
export const logoutUser: RequestHandler = asyncHandler(
  async (req: AuthRequest, res) => {
    res.clearCookie("token", {
      httpOnly: true,
    });

    return res.status(200).json({ success: true, data: {} });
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

// @desc    Update user details
// @route   PUT /api/v1/auth/details
// @access  Private
export const updateDetails = asyncHandler(
  async (req: AuthRequest, res, next) => {
    const fieldsToUpdate = {
      name: req.body.name,
      email: req.body.email,
    };

    // req.user.id comes from token processed in middleware
    const user = await User.findByIdAndUpdate(req.user?.id, fieldsToUpdate, {
      new: true,
      runValidators: true,
    });

    if (!user) {
      return next(new ErrorResponse(`User ${req.user?.id} not found`, 401));
    }

    res.status(200).json({ sucess: true, data: user });
  },
);

// @desc    Update password
// @route   PUT /api/v1/auth/password
// @access  Private
export const updatePassword = asyncHandler(
  async (req: AuthRequest, res, next) => {
    const user = await User.findById(req.user?.id).select("+password");

    if (!user) {
      return next(new ErrorResponse(`User ${req.user?.id} not found`, 401));
    }

    // check current password
    const isPassword = await user?.matchPassword(req.body.currentPassword);

    if (!isPassword) {
      return next(new ErrorResponse(`Incorrect Password`, 401));
    }

    // client sends 'currentPassword' and 'newPassword'
    user.password = req.body.newPassword;

    // save set data to database
    await user.save();

    //create token and send response because there is a new password
    sendTokenResponse(user, 200, res);
  },
);

// @desc    Request an email to reset password
// @route   POST /api/v1/auth/forgot
// @access  Private
export const forgotPassword = asyncHandler(
  async (req: AuthRequest, res, next) => {
    // find user by email
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
      return next(new ErrorResponse(`There is no user with that email`, 404));
    }

    // get reset token
    const resetToken = user.getResetPasswordToken();

    // save the changes in database
    await user.save({ validateBeforeSave: false });

    // create reset url
    const resetUrl = `${req.protocol}://${req.get("host")}/api/v1/auth/reset/${resetToken}`;

    const message = `You are receiving this email because you (or someone else) has requested the reseet of a password. Please make a PUT request to: \n\n ${resetUrl}`;

    try {
      await sendEmail({
        email: user.email,
        subject: "Password Reset Token",
        message,
      });

      res.status(200).json({ sucess: true, data: "Email sent successfully" });
    } catch (err) {
      console.error(err);
      // clean reset variables
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;

      await user.save({ validateBeforeSave: false });
      return next(new ErrorResponse("Email could not be sent", 500));
    }
  },
);

// @desc    Reset password
// @route   PUT /api/v1/auth/reset/:resetToken
// @access  Public
export const resetPassword = asyncHandler(
  async (req: AuthRequest, res, next) => {
    if (!req.params.resetToken) {
      return next(new ErrorResponse("Invalid Token", 400));
    }

    // get hashed Token
    const resetPasswordToken = crypto
      .createHash("sha256")
      .update(req.params.resetToken as string)
      .digest("hex");

    // find the user with that non-expired token
    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return next(new ErrorResponse(`Invalid Token`, 400));
    }

    // set new password
    user.password = req.body.password;

    // clean reset variables
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save({ validateBeforeSave: false });

    //create token and send response
    sendTokenResponse(user, 200, res);
  },
);

// define filter for login
const loginSchema = z.object({
  email: z.email("Invalid email"),
  password: z.string().min(6),
});
