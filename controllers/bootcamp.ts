import type { RequestHandler } from "express";
import Bootcamp from "../models/Bootcamp.js";

// @desc    Get all bootcamps
// @route   GET /api/v1/bootcamps
// @access  Public
export const getBootcamps: RequestHandler = async (req, res, next) => {
  try {
    const bootcamps = await Bootcamp.find();
    res
      .status(200)
      .json({ success: true, count: bootcamps.length, data: bootcamps });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : error,
    });
  }
};

// @desc    Get single bootcamp
// @route   GET /api/v1/bootcamps/:id
// @access  Public
export const getBootcamp: RequestHandler = async (req, res, next) => {
  try {
    const bootcamp = await Bootcamp.findById(req.params.id);

    // if the id has the correct format but it doesn't exist
    if (!bootcamp)
      return res.status(400).json({
        success: false,
        error: "Instance not found",
      });
    res.status(200).json({ success: true, data: bootcamp });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : error,
    });
  }
};

// @desc    Create single bootcamp
// @route   POST /api/v1/bootcamps
// @access  Public
export const createBootcamp: RequestHandler = async (req, res, next) => {
  try {
    const bootcamp = await Bootcamp.create(req.body);
    res.status(201).json({ success: true, data: bootcamp });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : error,
    });
  }
};

// @desc    Update single bootcamp
// @route   PUT /api/v1/bootcamps/:id
// @access  Public
export const updateBootcamp: RequestHandler = async (req, res, next) => {
  try {
    const bootcamp = await Bootcamp.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!bootcamp)
      return res.status(400).json({
        success: false,
        error: "Instance not found",
      });

    res.status(200).json({ success: true, data: bootcamp });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : error,
    });
  }
};

// @desc    Delete single bootcamp
// @route   DELETE /api/v1/bootcamps/:id
// @access  Public
export const deleteBootcamp: RequestHandler = async (req, res, next) => {
  try {
    const bootcamp = await Bootcamp.findByIdAndDelete(req.params.id);

    if (!bootcamp)
      return res.status(400).json({
        success: false,
        error: "Cannot delete instance",
      });

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : error,
    });
  }
};
