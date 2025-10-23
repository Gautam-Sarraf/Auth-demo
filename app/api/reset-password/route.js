// app/api/reset-password/route.js
import { connectDB } from "@/lib/dbConnect";
import User from "@/models/User";
import crypto from "crypto";
import bcrypt from "bcryptjs";

export async function POST(req) {
  await connectDB();
  const { token, password } = await req.json();
  if (!token || !password) return new Response("Missing token or password", { status: 400 });

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() },
  });

  if (!user) return new Response("Invalid or expired token", { status: 400 });

  user.password = await bcrypt.hash(password, 10);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  return new Response(JSON.stringify({ message: "Password reset successful" }), { status: 200 });
}
