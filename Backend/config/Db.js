import mongoose from "mongoose";

export default async function dbConnect() {
  await mongoose.connect(process.env.mongoUrl);
  console.log("MongoDB connected");
}
