// load env variables
import "./utils/config.js";
// load library to manage files
import fs from "fs";
import mongoose from "mongoose";
import colors from "colors";

import Bootcamp from "./models/Bootcamp.js";
import Course from "./models/Course.js";
import { User } from "./models/User.js";
import Review from "./models/Review.js";

import path from "path";
import { fileURLToPath } from "url";

const __fileName = fileURLToPath(import.meta.url);
const __dirName = path.dirname(__fileName);

// env validation
const mongoUri = process.env.MONGO_URI;

if (!mongoUri) {
  throw new Error("MONGO_URI is not defined in environment variables");
}

// express not needed since the data to seed comes from a file
await mongoose.connect(mongoUri);

// read json files
const bootcamps = JSON.parse(
  fs.readFileSync(`${__dirName}/_data/bootcamps.json`, "utf-8"),
);

const courses = JSON.parse(
  fs.readFileSync(`${__dirName}/_data/courses.json`, "utf-8"),
);

const users = JSON.parse(
  fs.readFileSync(`${__dirName}/_data/users.json`, "utf-8"),
);

const reviews = JSON.parse(
  fs.readFileSync(`${__dirName}/_data/reviews.json`, "utf-8"),
);

// import into DB
const importData = async () => {
  try {
    await Bootcamp.create(bootcamps);
    await Course.create(courses);
    await User.create(users);
    await Review.create(reviews);
    console.log("Data imported...".green.inverse);
    process.exit();
  } catch (err) {
    console.error(err);
  }
};

const deleteData = async () => {
  try {
    await Bootcamp.deleteMany();
    await Course.deleteMany();
    await User.deleteMany();
    await Review.deleteMany();
    console.log("Data deleted...".red.inverse);
    process.exit();
  } catch (err) {
    console.error(err);
  }
};

if (process.argv[2] === "-i") importData();
else if (process.argv[2] === "-d") deleteData();
