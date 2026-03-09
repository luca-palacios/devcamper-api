import type { Request as CoreRequest } from "express-serve-static-core";
import { type IUserDocument } from "../models/User.js";

export interface AuthRequest extends CoreRequest {
  user?: IUserDocument | null;
}
