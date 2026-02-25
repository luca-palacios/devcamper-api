import express from "express";
import dotenv from "dotenv";
import bootcamps from "./routes/bootcamps.js";
import morgan from "morgan";
import connectDB from "./config/db.js";
import { Error as MongooseError } from "mongoose";

// load env vars
dotenv.config({ path: "./config/config.env" });

// mount express
const app = express();

// middleware to understand json - body parser
app.use(express.json());

////////////////////////
// start server function
const startServer = async () => {
  // connect to database
  await connectDB();

  // dev logging middleware
  if (process.env.NODE_ENV === "development") app.use(morgan("dev"));

  const PORT = process.env.PORT || 5000;

  // mount the routes from bootcamps
  app.use("/api/v1/bootcamps", bootcamps);

  // initialize Express
  const server = app.listen(PORT, () =>
    console.log(
      `Server running in ${process.env.NODE_ENV} mode on port ${PORT}`,
    ),
  );

  // Handled unhandled promise rejections
  process.on("unhandledRejection", (error: unknown) => {
    if (error instanceof MongooseError) {
      console.error(`Database Error: ${error.name} - ${error.message}`);
    }
    // close server & exist process
    server.close(() => process.exit(1));
  });
};
///////////////////////
///////////////////////

startServer();
