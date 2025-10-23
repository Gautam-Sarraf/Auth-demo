import mongoose from "mongoose";

export const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) return;

  await mongoose.connect(process.env.MONGO_URI, {
    dbName: "nextauth_demo",
  });
  console.log("MongoDB connected");
};
