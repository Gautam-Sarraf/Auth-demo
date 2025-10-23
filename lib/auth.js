// lib/auth.js
import jwt from "jsonwebtoken";
import { connectDB } from "./dbConnect";
import User from "@/models/User";

export async function getUserFromRequest(req) {
  const auth = req.headers.get("authorization") || "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const token = match[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    await connectDB();
    const user = await User.findById(payload.id).select("-password -resetPasswordToken -resetPasswordExpires");
    return user;
  } catch (err) {
    return null;
  }
}

