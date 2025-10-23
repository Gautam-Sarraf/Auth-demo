// app/api/user/me/route.js
import { connectDB } from "@/lib/dbConnect";
import User from "@/models/User";
import jwt from "jsonwebtoken";

async function getUserFromToken(req) {
  const auth = req.headers.get("authorization") || "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const token = match[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    await connectDB();
    return await User.findById(payload.id).select("-password -resetPasswordToken -resetPasswordExpires");
  } catch (err) {
    return null;
  }
}

export async function GET(req) {
  const user = await getUserFromToken(req);
  if (!user) return new Response("Unauthorized", { status: 401 });
  return new Response(JSON.stringify(user), { status: 200 });
}

export async function PATCH(req) {
  const user = await getUserFromToken(req);
  if (!user) return new Response("Unauthorized", { status: 401 });

  const body = await req.json();
  // allow updating name, image, and extended profile fields
  if (body.name !== undefined) user.name = body.name;
  if (body.image !== undefined) user.image = body.image;
  if (body.bio !== undefined) user.bio = body.bio;
  if (body.socials && typeof body.socials === "object") {
    user.socials = {
      twitter: body.socials.twitter || "",
      instagram: body.socials.instagram || "",
      website: body.socials.website || "",
    };
  }
  if (Array.isArray(body.hobbies)) {
    user.hobbies = body.hobbies.filter((h) => typeof h === "string").map((h) => h.trim()).filter(Boolean);
  }

  await user.save();
  const out = user.toObject();
  delete out.password;
  delete out.resetPasswordToken;
  delete out.resetPasswordExpires;
  return new Response(JSON.stringify(out), { status: 200 });
}
