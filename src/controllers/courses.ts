import Course from "../models/Course.js";
import Bootcamp from "../models/Bootcamp.js";
import type { RequestHandler } from "express";
import ErrorResponse from "../utils/errorResponse.js";
import { asyncHandler } from "../middleware/async.js";
import type { AuthRequest } from "../types/auth-request.js";

// @desc    Get courses
// @route   GET /api/v1/courses/
// @route   GET /api/v1/bootcamps/:bootcampId/courses
// @access  Public
export const getCourses: RequestHandler = asyncHandler(
  async (req, res, next) => {
    if (req.params.bootcampId) {
      // course from a specific bootcamp, no filters allowed
      const courses = await Course.find({ bootcamp: req.params.bootcampId });
      res
        .status(200)
        .json({ success: true, count: courses.length, data: courses });
    } else {
      // all courses of the bootcamps using filters
      res.status(200).json(res.locals.advancedResults);
    }
  },
);

// @desc    Get single course
// @route   GET /api/v1/courses/:id
// @access  Public
export const getCourse: RequestHandler = asyncHandler(
  async (req, res, next) => {
    const course = await Course.findById(req.params.id).populate({
      path: "bootcamp",
      select: "name description",
    });

    // routing 'api/v1/bootcamps/:bootcampId/courses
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

      if (course?.bootcamp._id.toString() !== req.params.bootcampId) {
        return next(
          new ErrorResponse(
            `Course with id of ${req.params.id} not found in Bootcamp with id of ${req.params.bootcampId}`,
            404,
          ),
        );
      }
    }

    if (!course)
      return next(
        new ErrorResponse(`Course not found with id of ${req.params.id}`, 404),
      );

    res.status(200).json({ success: true, data: course });
  },
);

// @desc    Create a course
// @route   POST /api/v1/bootcamps/:bootcampId/courses
// @access  Private
export const addCourse: RequestHandler = asyncHandler(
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

    // check if user owns bootcamp, if not, not allow to create courses
    if (req.user?._id.equals(bootcamp.user) && req.user?.role !== "admin")
      return next(
        new ErrorResponse(
          `User ${req.user?.id} is not authorized to create course to bootcamp ${req.params.bootcampId}`,
          401,
        ),
      );

    const course = await Course.create(req.body);

    res.status(200).json({ success: true, data: course });
  },
);

// @desc    Update a course
// @route   UPDATE /api/v1/courses/:id
// @route   UPDATE /api/v1/bootcamps/:bootcampId/courses/:id
// @access  Private
export const updateCourse: RequestHandler = asyncHandler(
  async (req: AuthRequest, res, next) => {
    let course = await Course.findById(req.params.id);

    // routing 'api/v1/bootcamps/:bootcampId/courses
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

      // check if user owns bootcamp, if not, not allow to create courses
      if (req.user?._id.equals(bootcamp.user) && req.user?.role !== "admin")
        return next(
          new ErrorResponse(
            `User ${req.user?.id} is not authorized to update course ${req.params.id}`,
            401,
          ),
        );

      if (course?.bootcamp._id.toString() !== req.params.bootcampId) {
        return next(
          new ErrorResponse(
            `Course with id of ${req.params.id} not found in Bootcamp with id of ${req.params.bootcampId}`,
            404,
          ),
        );
      }
    }

    if (!course) {
      return next(
        new ErrorResponse(`Course not found with id of ${req.params.id}`, 404),
      );
    }

    // check if user owns course, if not, not allow to create courses
    if (req.user?._id.equals(course.user) && req.user?.role !== "admin")
      return next(
        new ErrorResponse(
          `User ${req.user?.id} is not authorized to update course ${req.params.id}`,
          401,
        ),
      );

    course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, data: course });
  },
);

// @desc    Delete a course
// @route   DELETE /api/v1/courses/:id
// @route   DELETE /api/v1/bootcamps/:bootcampId/courses/:id
// @access  Private
export const deleteCourse: RequestHandler = asyncHandler(
  async (req: AuthRequest, res, next) => {
    const course = await Course.findById(req.params.id);

    // routing 'api/v1/bootcamps/:bootcampId/courses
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

      if (course?.bootcamp._id.toString() !== req.params.bootcampId) {
        return next(
          new ErrorResponse(
            `Course with id of ${req.params.id} not found in Bootcamp with id of ${req.params.bootcampId}`,
            404,
          ),
        );
      }

      // check if user owns bootcamp, if not, not allow to delete course
      if (req.user?._id.equals(bootcamp.user) && req.user?.role !== "admin")
        return next(
          new ErrorResponse(
            `User ${req.user?.id} is not authorized to delete course to bootcamp ${req.params.bootcampId}`,
            401,
          ),
        );
    }

    if (!course) {
      return next(
        new ErrorResponse(`Course not found with id of ${req.params.id}`, 404),
      );
    }

    // check if user owns course, if not, not allow to create courses
    if (req.user?._id.equals(course.user) && req.user?.role !== "admin")
      return next(
        new ErrorResponse(
          `User ${req.user?.id} is not authorized to delete course ${req.params.id}`,
          401,
        ),
      );

    await course.deleteOne();

    res.status(200).json({ success: true, data: {} });
  },
);
