// app/forgot-password/page.jsx
"use client";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setMsg(data.message || "Check your email");
    setPreviewUrl(data.previewUrl || "");
    if (res.ok) {
      const m = data.previewUrl ? "Reset email generated (preview available)" : (data.message || "Reset email sent if account exists");
      window.dispatchEvent(new CustomEvent("toast", { detail: { message: m, type: "success" } }));
    } else {
      window.dispatchEvent(new CustomEvent("toast", { detail: { message: data.message || "Error sending reset email", type: "error" } }));
    }
  };

  return (
    <div className="card">
      <h2>Forgot Password</h2>
      <form onSubmit={submit} className="form">
        <input type="email" placeholder="Your email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <button type="submit" className="btn">Send reset link</button>
      </form>
      {msg && <p className="msg">{msg}</p>}
      {previewUrl && (
        <p style={{ marginTop: "0.5rem" }}>
          <a href={previewUrl} target="_blank" rel="noreferrer">View test email</a>
        </p>
      )}
    </div>
  );
}
