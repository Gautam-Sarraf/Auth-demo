"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [msg, setMsg] = useState("");
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      window.location.href = "/profile";
    } else {
      // Proactively clear any stale auth cookie that would trigger middleware
      fetch("/api/logout", { method: "POST", credentials: "include" }).catch(() => {});
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch {}
    if (res.ok && data) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      window.dispatchEvent(new CustomEvent("toast", { detail: { message: "Logged in successfully ✅", type: "success" } }));
      router.push("/profile");
    } else {
      setMsg(data?.message || text || "Login failed");
      window.dispatchEvent(new CustomEvent("toast", { detail: { message: data?.message || text || "Login failed ❌", type: "error" } }));
    }
  };

  return (
    <div className="card">
      <h2>Login</h2>
      <form onSubmit={handleSubmit} className="form">
        <input type="email" placeholder="Email" required onChange={e => setForm({ ...form, email: e.target.value })}/>
        <input type="password" placeholder="Password" required onChange={e => setForm({ ...form, password: e.target.value })}/>
        <button type="button" className="btn" onClick={() => window.location.href = "/forgot-password"}>Forgot Password? <a href="/forgot-password">Click here</a></button>
        <button type="submit" className="btn">Login</button>
      </form>
      {msg && <p className="msg">{msg}</p>}
    </div>
  );
}
