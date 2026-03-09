import {
  Schema,
  model,
  type InferSchemaType,
  type HydratedDocument,
} from "mongoose";

import slugify from "@sindresorhus/slugify";
import geocoder from "../utils/geocoder.js";

const BootcampSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Add a name, please"],
      unique: true,
      trim: true,
      maxlength: [50, "Name cannot be more than 50 characters"],
    },
    slug: String,
    description: {
      type: String,
      required: [true, "Add a description, please"],
      maxlength: [500, "Description cannot be more than 50 characters"],
    },
    website: {
      type: String,
      match: [
        /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/,
        "Please use a valid URL with HTTP or HTTPS",
      ],
    },
    phone: {
      type: String,
      maxlength: [20, "Phone number can not be longer than 20 characters"],
    },
    email: {
      type: String,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please add a valid email",
      ],
    },
    address: {
      type: String,
      required: [true, "Add an address, please"],
    },
    location: {
      // GeoJSON Point
      type: {
        type: String,
        enum: ["Point"],
      },
      coordinates: {
        type: [Number],
        index: "2dsphere",
      },
      formattedAddress: String,
      street: String,
      city: String,
      state: String,
      zipcode: String,
      country: String,
    },
    careers: {
      // Array of strings
      type: [String],
      required: true,
      enum: [
        "Web Development",
        "Mobile Development",
        "UI/UX",
        "Data Science",
        "Business",
        "Other",
      ],
    },
    averageRating: {
      type: Number,
      min: [1, "Rating must be at least 1"],
      max: [10, "Rating must not be more than 10"],
    },
    averageCost: Number,
    photo: {
      type: String,
      default: "no-photo.jpg",
    },
    housing: {
      type: Boolean,
      default: false,
    },
    jobAssistance: {
      type: Boolean,
      default: false,
    },
    jobGuarantee: {
      type: Boolean,
      default: false,
    },
    acceptGi: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    user: {
      type: Schema.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

type Bootcamp = InferSchemaType<typeof BootcampSchema>;
type BootcampDocument = HydratedDocument<Bootcamp>;

// automatic filling of slug property (executed when 'saving' a document)
BootcampSchema.pre<BootcampDocument>("save", async function () {
  this.slug = slugify(this.name, { lowercase: true });
});

// geocode & create location field (executed when 'saving' a document)
BootcampSchema.pre<BootcampDocument>("save", async function () {
  // callback of geocoder
  const loc = await geocoder.geocode(this.address);

  if (!loc || loc.length === 0) {
    throw new Error(`Address not resolved: ${this.address}`);
  }

  this.location = {
    type: "Point",
    coordinates: [loc[0]?.longitude!, loc[0]?.latitude!],
    formattedAddress: loc[0]?.formattedAddress!,
    street: loc[0]?.streetName!,
    city: loc[0]?.city!,
    state: loc[0]?.stateCode!,
    zipcode: loc[0]?.zipcode!,
    country: loc[0]?.countryCode!,
  };

  // do not save address in DB
  this.set("address", undefined);
});

// cascade delete courses when a bootcamp is deleted
BootcampSchema.pre("findOneAndDelete", async function () {
  const docToProcess = await this.model.findOne(this.getQuery());

  if (docToProcess) {
    console.log(`Deleting courses of bootcamp: ${docToProcess._id}`);
    await model("Course").deleteMany({ bootcamp: docToProcess._id });
  }
});

// reverse populate with virtuals
// define 'courses' so to populate 'bootcamp' in its controller
BootcampSchema.virtual("courses", {
  ref: "Course",
  localField: "_id",
  foreignField: "bootcamp",
  justOne: false,
});

export default model<Bootcamp>("Bootcamp", BootcampSchema);
