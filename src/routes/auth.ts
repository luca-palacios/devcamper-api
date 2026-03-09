import express from "express";
import { getMe, loginUser, registerUser } from "../controllers/auth.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// for all authentication purposes, it is better to use POST
// out of security reasons, avoid caching, tokens in cookies
// usually in 'login', 'logout', 'refresh', 'register'
router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getMe);

export default router;
