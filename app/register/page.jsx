"use client";
import { useEffect, useState } from "react";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [msg, setMsg] = useState("");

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
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const text = await res.text();
    try {
      const data = JSON.parse(text);
      setMsg(data.message || (res.ok ? "Registered" : "Error"));
      if (res.ok) {
        window.dispatchEvent(new CustomEvent("toast", { detail: { message: "Registered successfully ✅", type: "success" } }));
      } else {
        window.dispatchEvent(new CustomEvent("toast", { detail: { message: data.message || "Registration failed ❌", type: "error" } }));
      }
    } catch {
      setMsg(res.ok ? "Registered" : text || "Error");
      window.dispatchEvent(new CustomEvent("toast", { detail: { message: res.ok ? "Registered" : (text || "Registration failed"), type: res.ok ? "success" : "error" } }));
    }
    console.log(form);
    console.log(res);
  };
  
  return (
    <div className="card">
      <h2>Register</h2>
      <form onSubmit={handleSubmit} className="form">
        <input type="text" placeholder="Name" required onChange={e => setForm({ ...form, name: e.target.value })}/>
        <input type="email" placeholder="Email" required onChange={e => setForm({ ...form, email: e.target.value })}/>
        <input type="password" placeholder="Password" required onChange={e => setForm({ ...form, password: e.target.value })}/>
        <button type="submit" className="btn">Register</button>
      </form>
      {msg && <p className="msg">{msg}</p>}
    </div>
  );
}
