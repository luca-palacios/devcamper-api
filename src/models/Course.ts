import {
  Schema,
  model,
  type InferSchemaType,
  type HydratedDocument,
} from "mongoose";
import Bootcamp from "./Bootcamp.js";

const CourseSchema = new Schema({
  title: {
    type: String,
    trim: true,
    required: [true, "Add a course title, please"],
  },
  description: {
    type: String,
    required: [true, "Add a description, please"],
  },
  weeks: {
    type: String,
    required: [true, "Add a weeks, please"],
  },
  tuition: {
    type: String,
    required: [true, "Add a tuition, please"],
  },
  minimumSkill: {
    type: String,
    required: [true, "Add a minimum skill, please"],
    enum: ["beginner", "intermediate", "advanced"],
  },
  scholarshipAvailable: {
    type: Boolean,
    default: false,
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

type Course = InferSchemaType<typeof CourseSchema>;
type CourseDocument = HydratedDocument<Course>;

// statis method to get average of course tuitions
CourseSchema.statics.getAverageCost = async function (bootcampId) {
  console.log("Calculating avg cost...".blue);

  // save the bootcampId and average of tuitions in 'obj'
  const obj = await this.aggregate([
    {
      $match: { bootcamp: bootcampId },
    },
    {
      $group: {
        _id: "$bootcamp",
        averageCost: { $avg: { $toDouble: "$tuition" } },
      },
    },
  ]);

  try {
    const average = obj.length > 0 ? obj[0].averageCost : 0;
    await Bootcamp.findByIdAndUpdate(bootcampId, {
      averageCost: Math.ceil(average),
    });
  } catch (err) {
    console.error(err);
  }
};

// call getAverageCost after (post) save
CourseSchema.post<CourseDocument>("save", function () {
  const model = this.constructor as any;
  model.getAverageCost(this.bootcamp);
});

// call getAverageCost before (pre) delete
CourseSchema.post<CourseDocument>(
  "deleteOne",
  { document: true, query: false },
  function () {
    const model = this.constructor as any;
    model.getAverageCost(this.bootcamp);
  },
);

export default model("Course", CourseSchema);
