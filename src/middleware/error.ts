import type { ErrorRequestHandler } from "express";
// extended class of Error with statusCode and custom message
import ErrorResponse from "../utils/errorResponse.js";
import mongoose from "mongoose";

const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // log to console for dev
  console.log(err);

  // mongoose bad objectId
  // if id has an invalid format, create a new error
  if (err.name === "CastError") {
    const message = `Bootcamp not found with id of ${err.value}`;
    error = new ErrorResponse(message, 404);
  }

  // mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const value = Object.values(err.keyValue)[0];
    const message = `Field '${field}' with value '${value}' already exists. Use another, please`;
    error = new ErrorResponse(message, 400);
  }

  //mongoose validation error
  if (err instanceof mongoose.Error.ValidationError) {
    const message = Object.values(err.errors).map((val) => val.message);
    error = new ErrorResponse(message.join(" | "), 400);
  }

  // rendering the error
  res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || "Server Error",
  });
};

export default errorHandler;
