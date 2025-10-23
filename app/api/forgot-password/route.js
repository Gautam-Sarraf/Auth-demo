// app/api/forgot-password/route.js
import { connectDB } from "@/lib/dbConnect";
import User from "@/models/User";
import crypto from "crypto";
import nodemailer from "nodemailer";

export async function POST(req) {
  await connectDB();
  const { email } = await req.json();
  if (!email) return new Response(JSON.stringify({ message: "Email required" }), { status: 400 });

  const user = await User.findOne({ email });
  if (!user) {
    // don't leak that email is missing — respond success to avoid enumeration
    return new Response(JSON.stringify({ message: "Email is not registered" }), { status: 200 });
  }

  // create token and expiry
  const token = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = Date.now() + 1000 * 60 * 60; // 1 hour
  await user.save();

  // prepare email
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const resetUrl = `${appUrl}/reset-password/${token}`;

  let transporter;
  const missingOrExampleHost = !process.env.SMTP_HOST || /example\.com$/i.test(process.env.SMTP_HOST);
  if (missingOrExampleHost) {
    // Dev fallback: use Ethereal test account (no real email is sent), returns preview URL
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: { user: testAccount.user, pass: testAccount.pass },
    });
  } else {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465, // true for 465
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  const message = {
    from: process.env.SMTP_USER || "no-reply@example.com",
    to: user.email,
    subject: "Password reset request",
    text: `You requested a password reset. Click the link to reset your password: ${resetUrl}\nIf you didn't request, ignore this.`,
    html: `<p>Click the link to reset your password (valid for 1 hour):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
  };

  try {
    const info = await transporter.sendMail(message);
    if (missingOrExampleHost) {
      const preview = nodemailer.getTestMessageUrl(info);
      return new Response(
        JSON.stringify({ message: "Reset email prepared (dev)", previewUrl: preview }),
        { status: 200 }
      );
    }
  } catch (err) {
    console.error("Email send error:", err);
    // In case of email failure, invalidate token
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    return new Response(JSON.stringify({ message: "Error sending email" }), { status: 500 });
  }

  return new Response(JSON.stringify({ message: "If that email exists, a reset link was sent." }), { status: 200 });
}
