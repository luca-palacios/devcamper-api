import type { RequestHandler } from "express";
import ErrorResponse from "../utils/errorResponse.js";
import { asyncHandler } from "../middleware/async.js";
import Bootcamp from "../models/Bootcamp.js";
import Review from "../models/Review.js";
import type { AuthRequest } from "../types/auth-request.js";

// @desc    Get reviews
// @route   GET /api/v1/reviews/
// @route   GET /api/v1/bootcamps/:bootcampId/reviews
// @access  Public
export const getReviews: RequestHandler = asyncHandler(
  async (req, res, next) => {
    if (req.params.bootcampId) {
      // review from a specific bootcamp, no filters allowed
      const reviews = await Review.find({ bootcamp: req.params.bootcampId });
      res
        .status(200)
        .json({ success: true, count: reviews.length, data: reviews });
    } else {
      // all courses of the bootcamps using filters
      res.status(200).json(res.locals.advancedResults);
    }
  },
);

// @desc    Get single review
// @route   GET /api/v1/reviews/:id
// @access  Public
export const getReview: RequestHandler = asyncHandler(
  async (req, res, next) => {
    const review = await Review.findById(req.params.id).populate({
      path: "bootcamp",
      select: "name description",
    });

    if (!review) {
      return next(
        new ErrorResponse(`Review not found with id of ${req.params.id}`, 404),
      );
    }

    res.status(200).json({ success: true, data: review });
  },
);

// @desc    Add review
// @route   POST /api/v1/bootcamps/:bootcampId/reviews/
// @access  Private
export const addReview: RequestHandler = asyncHandler(
  async (req: AuthRequest, res, next) => {
    req.body.bootcamp = req.params.bootcampId;
    // create user for course
    req.body.user = req.user?.id;

    const bootcamp = await Bootcamp.findById(req.params.bootcampId);

    if (!bootcamp) {
      return next(
        new ErrorResponse(
          `Bootcamp not found with id of ${req.params.bootcampId}`,
          404,
        ),
      );
    }

    const review = await Review.create(req.body);

    res.status(200).json({ success: true, data: review });
  },
);

// @desc    Update a review
// @route   UPDATE /api/v1/reviews/:id
// @route   UPDATE /api/v1/bootcamps/:bootcampId/reviews/:id
// @access  Private
export const updateReview: RequestHandler = asyncHandler(
  async (req: AuthRequest, res, next) => {
    let review = await Review.findById(req.params.id);

    if (!review) {
      return next(
        new ErrorResponse(`Course not found with id of ${req.params.id}`, 404),
      );
    }

    // routing 'api/v1/bootcamps/:bootcampId/reviews
    if (req.params.bootcampId) {
      const bootcamp = await Bootcamp.findById(req.params.bootcampId);

      if (!bootcamp) {
        return next(
          new ErrorResponse(
            `Bootcamp not found with id of ${req.params.bootcampId}`,
            404,
          ),
        );
      }

      if (review?.bootcamp._id.toString() !== req.params.bootcampId) {
        return next(
          new ErrorResponse(
            `Review with id of ${req.params.id} not found in Bootcamp with id of ${req.params.bootcampId}`,
            404,
          ),
        );
      }
    }

    // check if user owns review, if not, not allow to update review
    if (!req.user?._id.equals(review.user) && req.user?.role !== "admin")
      return next(
        new ErrorResponse(
          `User ${req.user?.id} is not authorized to update review ${req.params.id}`,
          401,
        ),
      );

    review = await Review.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, data: review });
  },
);

// @desc    Delete a review
// @route   DELETE /api/v1/reviews/:id
// @route   DELETE /api/v1/bootcamps/:bootcampId/reviews/:id
// @access  Private
export const deleteReview: RequestHandler = asyncHandler(
  async (req: AuthRequest, res, next) => {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return next(
        new ErrorResponse(`Review not found with id of ${req.params.id}`, 404),
      );
    }

    // routing 'api/v1/bootcamps/:bootcampId/reviews
    if (req.params.bootcampId) {
      const bootcamp = await Bootcamp.findById(req.params.bootcampId);

      if (!bootcamp) {
        return next(
          new ErrorResponse(
            `Bootcamp not found with id of ${req.params.bootcampId}`,
            404,
          ),
        );
      }

      if (review?.bootcamp._id.toString() !== req.params.bootcampId) {
        return next(
          new ErrorResponse(
            `Review with id of ${req.params.id} not found in Bootcamp with id of ${req.params.bootcampId}`,
            404,
          ),
        );
      }
    }

    // check if user owns review, if not, not allow to delete review
    // if user is admin and not the owner, they can delete
    if (!req.user?._id.equals(review.user) && req.user?.role !== "admin")
      return next(
        new ErrorResponse(
          `User ${req.user?.id} is not authorized to delete review ${req.params.id}`,
          401,
        ),
      );

    await review.deleteOne();

    res.status(200).json({ success: true, data: {} });
  },
);
