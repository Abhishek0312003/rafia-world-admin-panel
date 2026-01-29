import api from "../../services/api";

/* =====================================================
   AUTH
===================================================== */

/* LOGIN (EMAIL + PASSWORD) */
export const loginAdmin = async (data) => {
  const res = await api.post("/admin-auth/login", data);
  return res.data;
};

/* VERIFY OTP */
export const verifyAdminOtp = async (data) => {
  const res = await api.post("/admin-auth/login/verify-otp", data);
  return res.data;
};

/* FORGOT PASSWORD */
export const forgotPassword = async (data) => {
  const res = await api.post("/admin-auth/forgot-password", data);
  return res.data;
};

/* RESET PASSWORD */
export const resetPassword = async (data) => {
  const res = await api.post("/admin-auth/reset-password", data);
  return res.data;
};

/* LOGOUT */
export const logoutAdmin = async (data) => {
  const res = await api.post("/admin-auth/logout", data);
  return res.data;
};

/* REFRESH TOKEN */
export const refreshAdminToken = async (data) => {
  const res = await api.post("/admin-auth/refresh-token", data);
  return res.data;
};

/* =====================================================
   ADMIN MANAGEMENT (PROTECTED)
===================================================== */

/* UPDATE OWN ADMIN PROFILE (NAME + IMAGE) */
export const updateMyAdminProfile = async (formData) => {
  const res = await api.put(
    "/admin-auth/me/update-profile",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" }
    }
  );
  return res.data;
};

/* GET ALL ADMINS */
export const getAllAdmins = async () => {
  const res = await api.get("/admin-auth/all");
  return res.data;
};

/* CREATE ADMIN BY ADMIN */
export const createAdminByAdmin = async (formData) => {
  const res = await api.post(
    "/admin-auth/create-by-admin",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" }
    }
  );
  return res.data;
};

/* UPDATE OTHER ADMIN (NO EMAIL / PASSWORD) */
export const updateAdminByAdmin = async (adminPublicId, formData) => {
  const res = await api.put(
    `/admin-auth/update/${adminPublicId}`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" }
    }
  );
  return res.data;
};

/* ACTIVATE / DEACTIVATE ADMIN */
export const toggleAdminStatus = async (adminPublicId, isActive) => {
  const res = await api.patch(
    `/admin-auth/status/${adminPublicId}`,
    { isActive }
  );
  return res.data;
};
