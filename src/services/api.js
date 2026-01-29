import axios from "axios";
import { store } from "../app/store";
import {
  setTokens,
  logout,
} from "../features/auth/authSlice";

/* ============================
   AXIOS INSTANCE
============================ */
const api = axios.create({
  baseURL: "http://localhost:4001/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
});

/* ============================
   REQUEST INTERCEPTOR
============================ */
api.interceptors.request.use((config) => {
  const { accessToken } = store.getState().auth;

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

/* ============================
   RESPONSE INTERCEPTOR
   AUTO REFRESH TOKEN
============================ */
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        const { refreshToken } = store.getState().auth;

        if (!refreshToken) {
          store.dispatch(logout());
          return Promise.reject(error);
        }

        const res = await axios.post(
          "http://localhost:4001/api/v1/admin-auth/refresh-token",
          { refreshToken }
        );

        const {
          accessToken: newAccessToken,
          refreshToken: newRefreshToken,
          sessionId,
        } = res.data.data;

        /* SAVE NEW TOKENS (ROTATION SAFE) */
        store.dispatch(
          setTokens({
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
            sessionId,
          })
        );

        originalRequest.headers.Authorization =
          `Bearer ${newAccessToken}`;

        return api(originalRequest);
      } catch (err) {
        store.dispatch(logout());
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
