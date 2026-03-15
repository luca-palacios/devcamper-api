import express from "express";
import advancedResults from "../middleware/advancedResults.js";
import Review from "../models/Review.js";
import { protect, authorize } from "../middleware/auth.js";
import {
  addReview,
  deleteReview,
  getReview,
  getReviews,
  updateReview,
} from "../controllers/reviews.js";

// mergeParams allows to access to params like :bootcampId
const router = express.Router({ mergeParams: true });

// routing of different resources considering controllers
router
  .route("/")
  .get(
    advancedResults(Review, {
      path: "bootcamp",
      select: "name description",
    }),
    getReviews,
  )
  .post(protect, authorize("user", "admin"), addReview);

router
  .route("/:id")
  .get(getReview)
  .put(protect, authorize("user", "admin"), updateReview)
  .delete(protect, authorize("user", "admin"), deleteReview);

export default router;
