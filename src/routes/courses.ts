import express from "express";
import {
  getCourses,
  getCourse,
  addCourse,
  updateCourse,
  deleteCourse,
} from "../controllers/courses.js";
import advancedResults from "../middleware/advancedResults.js";
import Course from "../models/Course.js";
import { protect, authorize } from "../middleware/auth.js";

// mergeParams allows to access to params like :bootcampId
const router = express.Router({ mergeParams: true });

// routing of different resources considering controllers
router
  .route("/")
  .get(
    advancedResults(Course, {
      path: "bootcamp",
      select: "name description",
    }),
    getCourses,
  )
  .post(protect, authorize("publisher", "admin"), addCourse);

// individual course
router
  .route("/:id")
  .get(getCourse)
  .put(protect, authorize("publisher", "admin"), updateCourse)
  .delete(protect, authorize("publisher", "admin"), deleteCourse);

export default router;
