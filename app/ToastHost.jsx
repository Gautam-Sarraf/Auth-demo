"use client";
import { useEffect, useState } from "react";

export default function ToastHost() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handler = (e) => {
      const { message, type = "info", duration = 3000 } = e.detail || {};
      const id = Date.now() + Math.random();
      setToasts((t) => [...t, { id, message, type }]);
      setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), duration);
    };
    window.addEventListener("toast", handler);
    return () => window.removeEventListener("toast", handler);
  }, []);

  return (
    <div style={{ position: "fixed", top: 16, right: 16, zIndex: 9999, display: "flex", flexDirection: "column", gap: 12 }}> {/* Increased gap */}
      {toasts.map((t) => (
        <div
          key={t.id}
          style={{
            background: t.type === "error" ? "#fee2e2" : t.type === "success" ? "#dcfce7" : "#e0f2fe",
            color: "#111827",
            border: "1px solid rgba(0,0,0,0.08)",
            borderRadius: 8,
            padding: "24px 28px", /* Increased padding */
            boxShadow: "0 8px 16px rgba(0,0,0,0.08)",
            transform: "translateY(0)",
            transition: "all 1s ease",
            minWidth: 280, /* Increased minimum width */
          }}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
