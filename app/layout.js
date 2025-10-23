// app/layout.jsx
import "./globals.css";
import ToastHost from "./ToastHost";
import BlockedAlert from "./BlockedAlert";
import Link from "next/link";
export const metadata = {
  title: "Next.js Auth App",
  description: "Login / Register / Profile demo",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "'Montserrat', sans-serif",
          margin: 0,
          padding: 0,
          minHeight: "100vh",
          background: "linear-gradient(to right, #e0f7fa 0%, #b3e5fc 50%, #e0f7fa 100%)",
        }}
      >
        <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1rem 1.25rem", background: "white", borderBottom: "1px solid #e5e7eb", color: "#111827" }}>
          <a href="/" style={{ fontWeight: 700, fontSize: 22 }}>SkyAuth</a> {/* Increased from 20 */}
          <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
            <Link href="/login" style={{ fontSize: "1.05rem" }}>Login</Link> {/* Slightly larger font */}
            <Link href="/register" style={{ fontSize: "1.05rem" }}>Sign Up</Link> {/* Slightly larger font */}
            <Link href="/profile" aria-label="Profile" title="Profile" style={{ display: "inline-flex", width: 42, height: 42, borderRadius: "9999px", alignItems: "center", justifyContent: "center", background: "#e0f2fe", border: "1px solid #bae6fd" }}>👤</Link> {/* Larger icon */}
          </div>
        </nav>

        <main style={{ padding: "2.5rem" }}>{children}</main> {/* Increased padding */}
        <ToastHost />
        <BlockedAlert />
      </body>
    </html>
  );
}
