import { connectDB } from "@/lib/dbConnect";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function POST(req) {
  await connectDB();
  // If already authenticated, block registering again
  const auth = req.headers.get("authorization") || "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (match) {
    try {
      jwt.verify(match[1], process.env.JWT_SECRET);
      return new Response(JSON.stringify({ message: "Already authenticated" }), { status: 400 });
    } catch {}
  }
  const { name, email, password } = await req.json();
  if (!name || !email || !password) {
    return new Response(JSON.stringify({ message: "All fields are required" }), { status: 400 });
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return new Response(JSON.stringify({ message: "Email already exists" }), { status: 400 });
  }

  const hashed = await bcrypt.hash(password, 10);
  const newUser = await User.create({ name, email, password: hashed });

  const user = newUser.toObject();
  delete user.password;
  delete user.resetPasswordToken;
  delete user.resetPasswordExpires;

  return new Response(JSON.stringify({ message: "User registered", user }), { status: 201 }
);
}
