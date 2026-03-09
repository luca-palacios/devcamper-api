import Bootcamp from "../models/Bootcamp.js";
import type { RequestHandler } from "express";
import ErrorResponse from "../utils/errorResponse.js";
import { asyncHandler } from "../middleware/async.js";
import geocoder from "../utils/geocoder.js";
import type { UploadedFile } from "express-fileupload";
import path from "node:path";
import type { AuthRequest } from "../types/auth-request.js";

// @desc    Get all bootcamps
// @route   GET /api/v1/bootcamps
// @access  Public
export const getBootcamps: RequestHandler = asyncHandler(
  async (req, res, next) => {
    res.status(200).json(res.locals.advancedResults);
  },
);

// @desc    Get single bootcamp
// @route   GET /api/v1/bootcamps/:id
// @access  Public
export const getBootcamp: RequestHandler = asyncHandler(
  async (req, res, next) => {
    const bootcamp = await Bootcamp.findById(req.params.id);

    // if it doesn't exist it doesn't give an error
    // so an error response is created
    if (!bootcamp)
      return next(
        new ErrorResponse(
          `Bootcamp not found with id of ${req.params.id}`,
          404,
        ),
      );

    res.status(200).json({ success: true, data: bootcamp });
  },
);

// @desc    Create single bootcamp
// @route   POST /api/v1/bootcamps
// @access  Public
export const createBootcamp: RequestHandler = asyncHandler(
  async (req: AuthRequest, res, next) => {
    // add user to req.body
    req.body.user = req.user?.id;

    //check for published bootcamps
    const publishedBootcamp = await Bootcamp.findOne({
      user: req.body.user,
    });

    // if the user is not an admin, they can only add one bootcamp
    if (publishedBootcamp && req.user?.role !== "admin") {
      return next(
        new ErrorResponse(
          `The user with ID ${req.body.user} has already published a bootcamp`,
          404,
        ),
      );
    }

    const bootcamp = await Bootcamp.create(req.body);
    res.status(201).json({ success: true, data: bootcamp });
  },
);

// @desc    Update single bootcamp
// @route   PUT /api/v1/bootcamps/:id
// @access  Public
export const updateBootcamp: RequestHandler = asyncHandler(
  async (req: AuthRequest, res, next) => {
    let bootcamp = await Bootcamp.findById(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!bootcamp)
      return next(
        new ErrorResponse(
          `Bootcamp not found with id of ${req.params.id}`,
          404,
        ),
      );

    // check if user owns bootcamp, if not, not allow to update
    if (req.user?._id.equals(bootcamp.user) && req.user?.role !== "admin")
      return next(
        new ErrorResponse(
          `User ${req.user?.id} is not authorized to update bootcamp ${req.params.id}`,
          401,
        ),
      );

    bootcamp = await Bootcamp.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, data: bootcamp });
  },
);

// @desc    Delete single bootcamp
// @route   DELETE /api/v1/bootcamps/:id
// @access  Public
export const deleteBootcamp: RequestHandler = asyncHandler(
  async (req: AuthRequest, res, next) => {
    const bootcamp = await Bootcamp.findById(req.params.id);

    if (!bootcamp)
      return next(
        new ErrorResponse(
          `Bootcamp not found with id of ${req.params.id}`,
          404,
        ),
      );

    // check if user owns bootcamp, if not, not allow to delete
    if (req.user?._id.equals(bootcamp.user) && req.user?.role !== "admin")
      return next(
        new ErrorResponse(
          `User ${req.user?.id} is not authorized to delete bootcamp ${req.params.id}`,
          401,
        ),
      );

    // delete bootcamp
    await bootcamp.deleteOne();

    res.status(200).json({ success: true, data: {} });
  },
);

// @desc    Add bootcamp's photo
// @route   POST /api/v1/bootcamps/:id/photo
// @access  Private
export const uploadPhotoBootcamp: RequestHandler = asyncHandler(
  async (req: AuthRequest, res, next) => {
    const bootcamp = await Bootcamp.findById(req.params.id);

    if (!bootcamp)
      return next(
        new ErrorResponse(
          `Bootcamp not found with id of ${req.params.id}`,
          404,
        ),
      );

    // check if user owns bootcamp, if not, not allow to upload photo
    if (req.user?._id.equals(bootcamp.user) && req.user?.role !== "admin")
      return next(
        new ErrorResponse(
          `User ${req.user?.id} is not authorized to upload photo`,
          401,
        ),
      );

    // check if there is a file post request
    // req.files is possible by fileupload library
    if (!req.files || !req.files.image) {
      return next(new ErrorResponse(`Attach a file, please`, 400));
    }

    const file = req.files.image as UploadedFile;

    // check if the file is an image
    if (!file.mimetype.startsWith("image")) {
      return next(new ErrorResponse(`Attach an image file, please`, 400));
    }

    // check if the image is less than 1MB (or the max configured)
    if (file.size > Number(process.env.MAX_FILE_SIZE ?? 100000)) {
      return next(
        new ErrorResponse(
          `Attach an image file less than ${process.env.MAX_FILE_SIZE}, please`,
          400,
        ),
      );
    }

    // create a custom file name
    file.name = `photo_${bootcamp._id}${path.parse(file.name).ext}`;

    file.mv(`${process.env.FILE_UPLOAD_PATH}/${file.name}`, async (err) => {
      if (err) {
        console.error(err);
        return next(new ErrorResponse(`Problem with file upload`, 500));
      }

      await Bootcamp.findByIdAndUpdate(req.params.id, { photo: file.name });
    });

    res.status(200).json({ success: true, data: file.name });
  },
);

// @desc    Get bootcamps within a radius
// @route   GET /api/v1/bootcamps/radius/:zipcode/:distance
// @access  Public
export const getBootcampsInRadius: RequestHandler = asyncHandler(
  async (req, res, next) => {
    const zipcode = req.params.zipcode as string;
    const distance = req.params.distance as string;

    // validation
    if (!zipcode && !distance) {
      return next(new ErrorResponse(`Zipcode and distance needed!`, 400));
    }

    // get latitude and longitude from geocoder
    const loc = await geocoder.geocode(zipcode);

    if (!loc || loc.length === 0) {
      throw new Error(`Zipcode not resolved: ${zipcode}`);
    }

    const lat = loc[0]?.latitude;
    const lng = loc[0]?.longitude;

    // calc radius using radians
    // divide distance by radius of Earth
    // Earth radius = 3.963 mi / 6378 km
    const radius = Number(distance) / 3963;

    const bootcamps = await Bootcamp.find({
      location: { $geoWithin: { $centerSphere: [[lng, lat], radius] } },
    });

    res
      .status(200)
      .json({ success: true, count: bootcamps.length, data: bootcamps });
  },
);
