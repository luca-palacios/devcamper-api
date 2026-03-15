import express from "express";
// controllers
import {
  getBootcamp,
  getBootcamps,
  createBootcamp,
  updateBootcamp,
  deleteBootcamp,
  getBootcampsInRadius,
  uploadPhotoBootcamp,
} from "../controllers/bootcamps.js";

// include other resource routers: 'course router'
import courseRouter from "./courses.js";
import reviewRouter from "./reviews.js";
import advancedResults from "../middleware/advancedResults.js";
import Bootcamp from "../models/Bootcamp.js";
import { authorize, protect } from "../middleware/auth.js";

const router = express.Router();

// re-routing into other resource router
router.use("/:bootcampId/courses", courseRouter);
router.use("/:bootcampId/reviews", reviewRouter);

// routing of different resources considering controllers
router
  .route("/")
  .get(advancedResults(Bootcamp, { path: "courses" }), getBootcamps)
  .post(protect, authorize("publisher", "admin"), createBootcamp);

// route to load photo, needs protection
router
  .route("/:id/photo")
  .put(protect, authorize("publisher", "admin"), uploadPhotoBootcamp);

router
  .route("/:id")
  .get(getBootcamp)
  .put(protect, authorize("publisher", "admin"), updateBootcamp)
  .delete(protect, authorize("publisher", "admin"), deleteBootcamp);

router.route("/radius/:zipcode/:distance").get(getBootcampsInRadius);

export default router;
