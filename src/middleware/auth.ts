import jwt, { type Secret } from "jsonwebtoken";
import { asyncHandler } from "./async.js";
import ErrorResponse from "../utils/errorResponse.js";
import { User } from "../models/User.js";
import type { RequestHandler, Response, NextFunction } from "express";
import type { AuthRequest } from "../types/auth-request.js";

// type for the token
interface JwtPayload {
  id: string; // this is the user id
  iat?: number;
  exp?: number;
}

export const protect: RequestHandler = asyncHandler(async function (
  req: AuthRequest,
  res,
  next,
) {
  let token;

  // get token from headers
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.cookies.token) {
    token = req.cookies.token;
  }

  // make sure token exists
  if (!token) {
    return next(new ErrorResponse("Not authorized to access this route", 401));
  }

  try {
    // verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET as Secret,
    ) as JwtPayload;

    // return user data
    req.user = await User.findById(decoded.id);

    // continue if it is authorized
    next();
  } catch (err) {
    return next(new ErrorResponse("Not authorized to access this route", 401));
  }
});

// grant access to specific roles
// 'roles' becomes an array
export const authorize = (...roles: String[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(
        new ErrorResponse(`Not authorized to access this route`, 401),
      );
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorResponse(
          `User role '${req.user.role}' is not authorized to access this route `,
          403,
        ),
      );
    }

    next();
  };
};
