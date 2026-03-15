import express from "express";
import {
  forgotPassword,
  getMe,
  loginUser,
  logoutUser,
  registerUser,
  resetPassword,
  updateDetails,
  updatePassword,
} from "../controllers/auth.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// for all authentication purposes, it is better to use POST
// out of security reasons, avoid caching, tokens in cookies
// usually in 'login', 'logout', 'refresh', 'register'
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);
router.get("/me", protect, getMe);
router.put("/details", protect, updateDetails);
router.put("/password", protect, updatePassword);
router.post("/forgot", forgotPassword);
router.put("/reset/:resetToken", resetPassword);

export default router;
