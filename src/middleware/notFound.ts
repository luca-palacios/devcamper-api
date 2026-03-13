import type { RequestHandler } from "express";
import ErrorResponse from "../utils/errorResponse.js";

const notFoundHandler: RequestHandler = (req, res, next) => {
  const error = new ErrorResponse(`Route not found: ${req.originalUrl}`, 404);
  next(error);
};

export default notFoundHandler;
