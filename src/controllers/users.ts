import { User } from "../models/User.js";
import type { RequestHandler } from "express";
import { asyncHandler } from "../middleware/async.js";
import advancedResults from "../middleware/advancedResults.js";

// @desc    Get all users
// @route   GET /api/v1/auth/users
// @access  Private/Admin
export const getUsers: RequestHandler = asyncHandler(async (req, res) => {
  res.status(200).json(res.locals.advancedResults);
});

// @desc    Get specific user
// @route   GET /api/v1/auth/users/:id
// @access  Private/Admin
export const getUser: RequestHandler = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  res.status(200).json({ success: true, data: user });
});

// @desc    Create user
// @route   POST /api/v1/auth/users
// @access  Private/Admin
export const createUser: RequestHandler = asyncHandler(async (req, res) => {
  const user = await User.create(req.body);

  res.status(201).json({ success: true, data: user });
});

// @desc    Update user
// @route   PUT /api/v1/auth/users/:id
// @access  Private/Admin
export const updateUser: RequestHandler = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ success: true, data: user });
});

// @desc    Delete user
// @route   DELETE /api/v1/auth/users/:id
// @access  Private/Admin
export const deleteUser: RequestHandler = asyncHandler(async (req, res) => {
  await User.findByIdAndDelete(req.params.id);

  res.status(200).json({ success: true, data: {} });
});
