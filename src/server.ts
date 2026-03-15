import "./utils/config.js";
import express from "express";
import bodyParser from "body-parser";
import bootcamps from "./routes/bootcamps.js";
import courses from "./routes/courses.js";
import auth from "./routes/auth.js";
import users from "./routes/users.js";
import reviews from "./routes/reviews.js";
import morgan from "morgan";
import colors from "colors";
import connectDB from "./config/db.js";
import { Error as MongooseError } from "mongoose";
import fileUpload from "express-fileupload";
import path from "node:path";
import { fileURLToPath } from "url";
import errorHandler from "./middleware/error.js";
import notFoundHandler from "./middleware/notFound.js";
import cookieParser from "cookie-parser";

const __fileName = fileURLToPath(import.meta.url);
const __dirName = path.dirname(__fileName);

// port variable
const PORT = process.env.PORT || 5000;

// mount express
const app = express();

// query parser = 'extended' and not simple
// so express interprets the [] in the url as nested object
app.set("query parser", "extended");

// middleware to understand json - body parser
app.use(express.json());

// use cookie-parser to read cookies in every request
// it needs type for ts
app.use(cookieParser());

// file uploading
// make the file upload process easy just using POST through req.files
app.use(fileUpload());

// set static folder
app.use(express.static(path.join(__dirName, "public")));

// dev logging middleware
if (process.env.NODE_ENV === "development") app.use(morgan("dev"));

// mount the first routes
app.use("/api/v1/bootcamps", bootcamps);
app.use("/api/v1/courses", courses);
app.use("/api/v1/auth", auth);
app.use("/api/v1/auth/users", users);
app.use("/api/v1/reviews", reviews);

// not-found-route handling
app.use(notFoundHandler);

// mount the next route, error handling
app.use(errorHandler);

// connect to database
await connectDB();

// initialize Express
const server = app.listen(PORT, () =>
  console.log(
    `Server running in ${process.env.NODE_ENV} mode on port ${PORT}`.yellow
      .bold,
  ),
);

// Handled unhandled promise rejections
process.on("unhandledRejection", (error: unknown) => {
  if (error instanceof MongooseError) {
    console.error(`Database Error: ${error.name} - ${error.message}`.red);
  }
  // close server & exist process
  server.close(() => process.exit(1));
});
