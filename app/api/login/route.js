import { connectDB } from "@/lib/dbConnect";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function POST(req) {
  await connectDB();
  // If already authenticated, block logging in again
  const auth = req.headers.get("authorization") || "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (match) {
    try {
      jwt.verify(match[1], process.env.JWT_SECRET);
      return new Response(JSON.stringify({ message: "Already authenticated" }), { status: 400 });
    } catch {}
  }
  const { email, password } = await req.json();

  const user = await User.findOne({ email });
  if (!user) return new Response("User not found", { status: 404 });

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) return new Response("Invalid credentials", { status: 401 });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
  const out = user.toObject();
  delete out.password;
  delete out.resetPasswordToken;
  delete out.resetPasswordExpires;

  const headers = new Headers({ "Content-Type": "application/json" });
  // Lightweight presence cookie for middleware; token remains in localStorage for API auth
  headers.append(
    "Set-Cookie",
    `auth=1; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}`
  );
  // Client-visible companion cookie so middleware can avoid false positives when client clears state
  headers.append(
    "Set-Cookie",
    `auth_client=1; Path=/; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}`
  );

  return new Response(JSON.stringify({ token, user: out }), { status: 200, headers });
}
