import mongoose from "mongoose";

const connectDB = async () => {
  // instead of try and catch, the error will be handled in main file
  const conn = await mongoose.connect(process.env.MONGO_URI);

  console.log(`MongoDB Connected: ${conn.connection.host}`.cyan.underline.bold);
};

export default connectDB;
