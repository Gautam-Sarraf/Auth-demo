// app/reset-password/[token]/page.jsx
"use client";
import { useState } from "react";
import { useParams } from "next/navigation";

export default function ResetPassword() {
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    if (res.ok) {
      setMsg("Password reset successful. You can now login.");
      window.dispatchEvent(new CustomEvent("toast", { detail: { message: "Password reset successful", type: "success" } }));
    } else {
      const text = await res.text();
      setMsg(text || "Error");
      window.dispatchEvent(new CustomEvent("toast", { detail: { message: text || "Error resetting password", type: "error" } }));
    }
  };

  return (
    <div className="card">
      <h2>Reset Password</h2>
      <form onSubmit={submit} className="form">
        <input type="password" placeholder="New password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit" className="btn">Set new password</button>
      </form>
      {msg && <p className="msg">{msg}</p>}
    </div>
  );
}
