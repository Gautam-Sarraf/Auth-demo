"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [preview, setPreview] = useState(null);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [twitter, setTwitter] = useState("");
  const [instagram, setInstagram] = useState("");
  const [website, setWebsite] = useState("");
  const [hobbiesInput, setHobbiesInput] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");
  const router = useRouter();

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) {
      setUser(storedUser);
      setName(storedUser.name);
      setBio(storedUser.bio || "");
      setTwitter(storedUser.socials?.twitter || "");
      setInstagram(storedUser.socials?.instagram || "");
      setWebsite(storedUser.socials?.website || "");
      setHobbiesInput((storedUser.hobbies || []).join(", "));
    }
  }, []);

  const getToken = () => localStorage.getItem("token");

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fd = new FormData();
    fd.append("file", file);

    const uploadRes = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await uploadRes.json();

    const token = getToken();
    const patchRes = await fetch("/api/user/me", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ image: data.url }),
    });

    if (patchRes.ok) {
      const updated = await patchRes.json();
      setUser(updated);
      localStorage.setItem("user", JSON.stringify(updated));
      setPreview(null);
      setMsg("Profile image updated");
      window.dispatchEvent(new CustomEvent("toast", { detail: { message: "Profile image updated ✅", type: "success" } }));
    }
  };

  const saveProfile = async () => {
    const token = getToken();
    const res = await fetch("/api/user/me", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name,
        bio,
        socials: { twitter, instagram, website },
        hobbies: hobbiesInput
          .split(",")
          .map((h) => h.trim())
          .filter(Boolean),
      }),
    });

    if (res.ok) {
      const updated = await res.json();
      setUser(updated);
      localStorage.setItem("user", JSON.stringify(updated));
      setMsg("Profile updated successfully");
      setEditMode(false);
      window.dispatchEvent(new CustomEvent("toast", { detail: { message: "Profile updated ✅", type: "success" } }));
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    const token = getToken();

    const res = await fetch("/api/change-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ oldPassword, newPassword }),
    });

    if (res.ok) {
      // setMsg("Password changed successfully");
      setOldPassword("");
      setNewPassword("");
      window.dispatchEvent(new CustomEvent("toast", { detail: { message: "Password changed successfully ✅", type: "success" } }));
    } else {
      const t = await res.text();
      setMsg(t || "Error changing password");
      window.dispatchEvent(new CustomEvent("toast", { detail: { message: t || "Error changing password ❌", type: "error" } }));
    }
  };

  const logout = async () => {
    try {
      await fetch("/api/logout", { method: "POST", credentials: "include" }); // clear auth cookie for middleware
    } catch {}
    // Immediately clear client-visible cookie as well
    try { document.cookie = "auth_client=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT"; } catch {}
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.dispatchEvent(new CustomEvent("toast", { detail: { message: "Logged out successfully ✅", type: "success", duration: 2000 } }));
    router.push("/login");
  };

  // Helper for consistent input/textarea styles
  const inputStyle = {
    padding: "0.6rem 0.75rem",
    border: "1px solid #e5e7eb",
    borderRadius: "4px", 
    width: "100%",
    boxSizing: "border-box",
    marginBottom: "0.75rem",
  };

  // Helper for consistent label styles
  const labelStyle = {
    display: "block",
    fontWeight: "600",
    marginTop: "1rem",
    marginBottom: "0.25rem",
  };

  if (!user) return <p style={{ textAlign: "center", marginTop: "2rem", color: "Black" }}>Log In To See Your Profile</p>;

  return (
    <div
      className="card-container"
      style={{
        maxWidth: 640,
        margin: "2rem auto",
        padding: "0", // Remove padding from main card
        border: "1px solid #ddd",
        borderRadius: "12px",
        fontFamily: "sans-serif",
        boxShadow: "0 4px 6px rgba(0,0,0,0.1)", // Add shadow for a floating effect
        overflow: "hidden", // Important for border-radius on children
        backgroundColor: "#fff",
      }}
    >
      {/* PROFILE VIEW */}
      {!editMode && (
        <div style={{ display: "flex", width: "100%" }}>
          {/* Left Column: Avatar & Basic Info */}
          <div
            style={{
              flex: "0 0 40%", // Take up 40% of the width
              background: "linear-gradient(to bottom right, #ff7e5f, #feb47b)", // Gradient from image
              padding: "2rem 1rem",
              textAlign: "center",
              color: "white",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img
              src={user.image || "/default-avatar.png"}
              alt="avatar"
              width={100}
              height={100}
              style={{ borderRadius: "50%", objectFit: "cover", border: "3px solid white", marginBottom: "1rem" }}
            />
            <p style={{ fontSize: "1.25rem", fontWeight: "bold", margin: "0 0 0.25rem 0" }}>{user.name}</p>
            {user.bio && <p style={{ margin: "0", fontSize: "0.9rem", opacity: 0.9 }}>{user.bio}</p>}
            {/* <div style={{ marginTop: "1rem", opacity: 0.8 }}>
              <span style={{ fontSize: "1.2rem" }}>&#x270E;</span>
            </div> */}
          </div>

          {/* Right Column: Detailed Info & Socials */}
          <div
            style={{
              flex: "1", // Take up the remaining 60%
              padding: "2rem",
              display: "flex",
              flexDirection: "column",
              gap: "1.5rem",
            }}
          >
            {/* Information Section (Email/Phone placeholder) */}
            <div>
              <h4 style={{ margin: "0 0 0.5rem 0", color: "#000", borderBottom: "1px solid #eee", paddingBottom: "0.5rem" }}>Information</h4>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
                <div>
                  <strong style={{ display: "block", marginBottom: "0.25rem", color: "#000" }}>Email</strong>
                  <p style={{ margin: 0, color: "#000" }}>{user.email}</p>
                </div>
                {/* Adding a placeholder for Phone as it's in the image but not in the state */}
                <div>
                  <strong style={{ display: "block", marginBottom: "0.25rem", color: "#000" }}>Phone</strong>
                  <p style={{ margin: 0, color: "#000" }}>{user.phone || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Projects Section (Recent/Most Viewed placeholder) */}
            <div>
              <h4 style={{ margin: "0 0 0.5rem 0", color: "#000", borderBottom: "1px solid #eee", paddingBottom: "0.5rem" }}>Projects</h4>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
                <div>
                  <strong style={{ display: "block", marginBottom: "0.25rem", color: "#000" }}>Hobbies</strong>
                  <p style={{ margin: 0, color: "#000", fontSize: "0.9rem" }}>{Array.isArray(user.hobbies) && user.hobbies.length > 0 ? user.hobbies.slice(0, 2).join(", ") : "None Listed"}</p>
                </div>
                {/* Adding placeholders for 'Most Viewed' and 'Recent' as in the image */}
                <div>
                  <strong style={{ display: "block", marginBottom: "0.25rem", color: "#000" }}>Status</strong>
                  <p style={{ margin: 0, color: "#000", fontSize: "0.9rem" }}>Active</p>
                </div>
              </div>
            </div>

            {/* Social Links */}
            {(user.socials?.twitter || user.socials?.instagram || user.socials?.website) && (
              <div style={{ marginTop: "0.5rem", display: "flex", gap: "1rem" }}>
                {user.socials?.twitter && (
                  <a href={user.socials.twitter} target="_blank" rel="noreferrer" style={{ color: "#1DA1F2", textDecoration: "none", fontSize: "1.2rem" }}>
                    &#x1F424; {/* Twitter bird or an icon */}
                  </a>
                )}
                {user.socials?.instagram && (
                  <a href={user.socials.instagram} target="_blank" rel="noreferrer" style={{ color: "#E1306C", textDecoration: "none", fontSize: "1.2rem" }}>
                    &#x1F4F8; {/* Camera or an icon */}
                  </a>
                )}
                {user.socials?.website && (
                  <a href={user.socials.website} target="_blank" rel="noreferrer" style={{ color: "#333", textDecoration: "none", fontSize: "1.2rem" }}>
                    &#x1F310; {/* Globe or an icon */}
                  </a>
                )}
              </div>
            )}
            
            {/* Buttons */}
            <div style={{ marginTop: "1rem", textAlign: "right" }}>
              <button
                onClick={() => setEditMode(true)}
                className="btn"
                style={{
                  background: "#007bff",
                  color: "white",
                  padding: "0.5rem 1rem",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  marginRight: "0.5rem",
                  transition: "background 0.3s",
                }}
              >
                Edit Profile
              </button>
              <button
                onClick={logout}
                className="btn"
                style={{
                  background: "#f44336",
                  color: "white",
                  padding: "0.5rem 1rem",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  transition: "background 0.3s",
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODE (Preserving original form structure for simplicity in edit mode) */}
      {editMode && (
        <div style={{ padding: "2rem" }}>
          <h2 style={{ textAlign: "center", marginBottom: "1.5rem" }}>Edit Profile</h2>
          <div style={{ textAlign: "center", marginBottom: "1rem" }}>
            <img
              src={preview || user.image || "/default-avatar.png"}
              alt="avatar"
              width={120}
              height={120}
              style={{ borderRadius: "50%", objectFit: "cover", border: "3px solid #ddd" }}
            />
            <div style={{ marginTop: "0.5rem" }}>
              <input type="file" onChange={handleImageChange} style={{ margin: "0 auto", display: "block" }} />
            </div>
          </div>

          <div className="form">
            <label style={labelStyle}>Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={inputStyle}
            />
            <label style={labelStyle}>Bio</label>
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} style={{ ...inputStyle, height: "auto" }} />

            <label style={labelStyle}>Social Links</label>
            <input type="text" placeholder="Twitter" value={twitter} onChange={(e) => setTwitter(e.target.value)} style={inputStyle} />
            <input type="text" placeholder="Instagram" value={instagram} onChange={(e) => setInstagram(e.target.value)} style={inputStyle} />
            <input type="text" placeholder="Website" value={website} onChange={(e) => setWebsite(e.target.value)} style={inputStyle} />

            <label style={labelStyle}>Hobbies (comma separated)</label>
            <input type="text" placeholder="e.g. Football, Chess" value={hobbiesInput} onChange={(e) => setHobbiesInput(e.target.value)} style={inputStyle} />
            <p style={{ marginTop: "1rem" }}>
              <strong>Email:</strong> {user.email}
            </p>
          </div>

          <h3 style={{ borderTop: "1px solid #eee", paddingTop: "1rem", marginTop: "1.5rem" }}>Change Password</h3>
          <form onSubmit={changePassword} className="form">
            <input
              type="password"
              placeholder="Old password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              style={inputStyle}
            />
            <input
              type="password"
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={inputStyle}
            />
            <button
              type="submit"
              className="btn"
              style={{
                background: "#4CAF50",
                color: "white",
                padding: "0.5rem 1rem",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                transition: "background 0.3s",
                marginTop: "0.5rem",
              }}
            >
              Change Password
            </button>
          </form>

          <div style={{ marginTop: "1.5rem", textAlign: "center" }}>
            <button
              onClick={saveProfile}
              style={{
                background: "#2196F3",
                color: "white",
                padding: "0.5rem 1rem",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                marginRight: "0.5rem",
                transition: "background 0.3s",
              }}
            >
              Save Changes
            </button>
            <button
              onClick={() => { setEditMode(false); setMsg(""); }}
              style={{
                background: "#777",
                color: "white",
                padding: "0.5rem 1rem",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                transition: "background 0.3s",
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}