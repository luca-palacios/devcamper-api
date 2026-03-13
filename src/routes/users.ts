import express from "express";
import {
  createUser,
  deleteUser,
  getUsers,
  getUser,
  updateUser,
} from "../controllers/users.js";
import advancedResults from "../middleware/advancedResults.js";
import { User } from "../models/User.js";
import { authorize, protect } from "../middleware/auth.js";

// mounting router
const router = express.Router();

// middlewares applying to all routes
router.use(protect);
router.use(authorize("admin"));

// CRUD for users: create, read, update, and delete
router.route("/").get(advancedResults(User), getUsers).post(createUser);
router.route("/:id").get(getUser).put(updateUser).delete(deleteUser);

export default router;
