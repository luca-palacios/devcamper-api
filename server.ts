import express from "express";
import dotenv from "dotenv";
import bootcamps from "./routes/bootcamps.js";
import morgan from "morgan";
import colors from "colors";
import connectDB from "./config/db.js";
import { Error as MongooseError } from "mongoose";
import errorHandler from "./middleware/error.js";

// load env vars
dotenv.config({ path: "./config/config.env" });

// port variable
const PORT = process.env.PORT || 5000;

// mount express
const app = express();

// middleware to understand json - body parser
app.use(express.json());

// dev logging middleware
if (process.env.NODE_ENV === "development") app.use(morgan("dev"));

// mount the first routes
app.use("/api/v1/bootcamps", bootcamps);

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
