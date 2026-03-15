import {
  Schema,
  model,
  type InferSchemaType,
  type HydratedDocument,
} from "mongoose";
import Bootcamp from "./Bootcamp.js";

const ReviewSchema = new Schema({
  title: {
    type: String,
    trim: true,
    required: [true, "Add a title for the review, please"],
    maxlength: 100,
  },
  text: {
    type: String,
    required: [true, "Add some text, please"],
  },
  rating: {
    type: Number,
    min: 1,
    max: 10,
    required: [true, "Add a rating between 1 and 10, please"],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  bootcamp: {
    type: Schema.ObjectId,
    ref: "Bootcamp",
    required: true,
  },
  user: {
    type: Schema.ObjectId,
    ref: "User",
    required: true,
  },
});

type Review = InferSchemaType<typeof ReviewSchema>;
type ReviewDocument = HydratedDocument<Review>;

// prevent user from submitting more than one review per bootcamp
ReviewSchema.index({ bootcamp: 1, user: 1 }, { unique: true });

// statis method to get average rating of bootcamp
ReviewSchema.statics.getAverageRating = async function (bootcampId) {
  console.log("Calculating avg rating...".blue);

  // save the bootcampId and average of tuitions in 'obj'
  const obj = await this.aggregate([
    {
      $match: { bootcamp: bootcampId },
    },
    {
      $group: {
        _id: "$bootcamp",
        averageRating: { $avg: { $toDouble: "$rating" } },
      },
    },
  ]);

  try {
    const average = obj.length > 0 ? obj[0].averageRating : 0;
    await Bootcamp.findByIdAndUpdate(bootcampId, {
      averageRating: Math.ceil(average),
    });
  } catch (err) {
    console.error(err);
  }
};

// call getAverageCost after (post) save
ReviewSchema.post<ReviewDocument>("save", function () {
  const model = this.constructor as any;
  model.getAverageRating(this.bootcamp);
});

// call getAverageCost before (pre) delete
ReviewSchema.post<ReviewDocument>(
  "deleteOne",
  { document: true, query: false },
  function () {
    const model = this.constructor as any;
    model.getAverageRating(this.bootcamp);
  },
);

export default model("Review", ReviewSchema);
