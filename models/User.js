// models/User.js
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  image: { type: String, default: "/vercel.svg" },
  bio: { type: String, default: "" },
  socials: {
    twitter: { type: String, default: "" },
    instagram: { type: String, default: "" },
    website: { type: String, default: "" },
  },
  hobbies: { type: [String], default: [] },
  resetPasswordToken: String,
  resetPasswordExpires: Date,
}, { timestamps: true });

const User =  mongoose.models.User || mongoose.model("User", userSchema)

export default User;
