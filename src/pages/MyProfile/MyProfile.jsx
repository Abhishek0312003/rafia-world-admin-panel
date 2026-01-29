import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateMyAdminProfile } from "../../features/auth/authService";
import { clearMessage } from "../../features/auth/authSlice";

/* ============================
   FALLBACK IMAGE (LOCAL ASSET)
============================ */
import fallbackImage from "../../assets/fallbackimg_with_background.png";

/* ============================
   BRAND COLORS
============================ */
const COLORS = {
  primary: "#4b2e1a",
  secondary: "#8d6e4b",
  bgFrom: "#f6f2eb",
  bgTo: "#efe6dc",
  hover: "#f3e9df",
};

/* =====================================================
   FORCE CLOUDINARY FORMAT (HEIC → JPG)
===================================================== */
const forceCloudinaryJpg = (url) => {
  if (!url) return null;

  if (!url.includes("res.cloudinary.com")) {
    return url;
  }

  if (url.includes("/upload/f_jpg")) {
    return url;
  }

  return url.replace("/upload/", "/upload/f_jpg,q_auto/");
};

function MyProfile() {
  const dispatch = useDispatch();
  const { admin } = useSelector((state) => state.auth);

  const [fullName, setFullName] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [preview, setPreview] = useState(fallbackImage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /* ============================
     INIT PROFILE
  ============================ */
  useEffect(() => {
    if (!admin) return;

    setFullName(admin.FullName || "");

    const imageUrl = forceCloudinaryJpg(admin.ProfilePicUrl);
    setPreview(imageUrl || fallbackImage);
  }, [admin]);

  /* ============================
     IMAGE CHANGE
  ============================ */
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setProfileImage(file);

    try {
      const objectUrl = URL.createObjectURL(file);
      setPreview(objectUrl);
    } catch {
      setPreview(fallbackImage);
    }
  };

  /* ============================
     CLEANUP
  ============================ */
  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  /* ============================
     SUBMIT
  ============================ */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!fullName.trim()) {
      setError("Full name is required");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("fullName", fullName.trim());
      if (profileImage) {
        formData.append("profileImage", profileImage);
      }

      const res = await updateMyAdminProfile(formData);
      const updatedAdmin = res.data;

      localStorage.setItem("admin", JSON.stringify(updatedAdmin));
      dispatch(clearMessage());

      const imageUrl = forceCloudinaryJpg(updatedAdmin.ProfilePicUrl);
      setPreview(imageUrl || fallbackImage);

      setSuccess("Profile updated successfully");
      setProfileImage(null);
    } catch (err) {
      setError(
        err?.response?.data?.message || "Failed to update profile"
      );
    } finally {
      setLoading(false);
    }
  };

  if (!admin) return <p>Loading profile...</p>;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: `linear-gradient(135deg, ${COLORS.bgFrom}, ${COLORS.bgTo})`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          background: "#fff",
          borderRadius: "14px",
          padding: "24px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
        }}
      >
        <h2
          style={{
            textAlign: "center",
            color: COLORS.primary,
            marginBottom: "20px",
          }}
        >
          My Profile
        </h2>

        {error && (
          <p style={{ color: "red", marginBottom: "10px" }}>
            {error}
          </p>
        )}
        {success && (
          <p style={{ color: "green", marginBottom: "10px" }}>
            {success}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          {/* PROFILE IMAGE */}
          <div style={{ textAlign: "center", marginBottom: "16px" }}>
            <img
              src={preview}
              alt="profile"
              width="110"
              height="110"
              style={{
                borderRadius: "50%",
                objectFit: "cover",
                border: `3px solid ${COLORS.primary}`,
                background: COLORS.bgFrom,
              }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = fallbackImage;
              }}
            />
          </div>

          {/* IMAGE INPUT */}
          <div style={{ marginBottom: "14px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "6px",
                color: COLORS.primary,
                fontWeight: 500,
              }}
            >
              Profile Image
            </label>
            <input
              type="file"
              accept="image/*,.heic,.HEIC"
              onChange={handleImageChange}
              style={{
                width: "100%",
                padding: "8px",
                borderRadius: "8px",
                border: "1px solid #ddd",
              }}
            />
          </div>

          {/* FULL NAME */}
          <div style={{ marginBottom: "14px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "6px",
                color: COLORS.primary,
                fontWeight: 500,
              }}
            >
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: "8px",
                border: "1px solid #ddd",
              }}
            />
          </div>

          {/* EMAIL */}
          <div style={{ marginBottom: "18px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "6px",
                color: COLORS.primary,
                fontWeight: 500,
              }}
            >
              Email
            </label>
            <input
              type="email"
              value={admin.Email}
              disabled
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: "8px",
                border: "1px solid #ddd",
                background: COLORS.hover,
              }}
            />
          </div>

          {/* BUTTON */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "10px",
              border: "none",
              cursor: "pointer",
              fontWeight: 600,
              background: COLORS.primary,
              color: "#fff",
            }}
          >
            {loading ? "Updating..." : "Update Profile"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default MyProfile;