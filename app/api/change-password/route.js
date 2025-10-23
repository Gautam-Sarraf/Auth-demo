// app/api/change-password/route.js
import { connectDB } from "@/lib/dbConnect";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function POST(req) {
  await connectDB();
  const auth = req.headers.get("authorization") || "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return new Response("Unauthorized", { status: 401 });

  const token = match[1];
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return new Response("Invalid token", { status: 401 });
  }

  const { oldPassword, newPassword } = await req.json();
  if (!oldPassword || !newPassword) return new Response("Missing passwords", { status: 400 });

  const user = await User.findById(payload.id);
  if (!user) return new Response("User not found", { status: 404 });

  const valid = await bcrypt.compare(oldPassword, user.password);
  if (!valid) return new Response("Old password incorrect", { status: 401 });

  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();

  return new Response(JSON.stringify({ message: "Password changed" }), { status: 200 });
}
