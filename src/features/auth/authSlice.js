import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  loginAdmin,
  verifyAdminOtp,
  forgotPassword,
  resetPassword,
} from "./authService";

/* ============================
   THUNKS
============================ */

/* LOGIN (EMAIL + PASSWORD) */
export const loginAdminThunk = createAsyncThunk(
  "auth/login",
  async (data, thunkAPI) => {
    try {
      return await loginAdmin(data);
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Login failed"
      );
    }
  }
);

/* VERIFY OTP */
export const verifyOtpThunk = createAsyncThunk(
  "auth/verifyOtp",
  async (data, thunkAPI) => {
    try {
      return await verifyAdminOtp(data);
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "OTP verification failed"
      );
    }
  }
);

/* FORGOT PASSWORD */
export const forgotPasswordThunk = createAsyncThunk(
  "auth/forgotPassword",
  async (data, thunkAPI) => {
    try {
      return await forgotPassword(data);
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Failed to send OTP"
      );
    }
  }
);

/* RESET PASSWORD */
export const resetPasswordThunk = createAsyncThunk(
  "auth/resetPassword",
  async (data, thunkAPI) => {
    try {
      return await resetPassword(data);
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Password reset failed"
      );
    }
  }
);

/* ============================
   SLICE
============================ */

const authSlice = createSlice({
  name: "auth",
  initialState: {
    admin: localStorage.getItem("admin")
      ? JSON.parse(localStorage.getItem("admin"))
      : null,
  
    accessToken: localStorage.getItem("accessToken"),
    refreshToken: localStorage.getItem("refreshToken"),
    sessionId: localStorage.getItem("sessionId"),
    isAuthenticated: !!localStorage.getItem("accessToken"),
    loading: false,
    error: null,
    message: null,
  },
  
  reducers: {
    setTokens(state, action) {
      const { accessToken, refreshToken, sessionId } =
        action.payload;

      state.accessToken = accessToken;
      state.refreshToken = refreshToken;
      state.sessionId = sessionId;
      state.isAuthenticated = true;

      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("refreshToken", refreshToken);
      localStorage.setItem("sessionId", sessionId);
    },

    clearMessage(state) {
      state.message = null;
      state.error = null;
    },

    logout(state) {
      state.admin = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.sessionId = null;
      state.isAuthenticated = false;

      localStorage.clear();
    },
  },
  extraReducers: (builder) => {
    builder

      /* ================= LOGIN ================= */
      .addCase(loginAdminThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginAdminThunk.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(loginAdminThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* ================= VERIFY OTP ================= */
      .addCase(verifyOtpThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyOtpThunk.fulfilled, (state, action) => {
        state.loading = false;
      
        const {
          accessToken,
          refreshToken,
          sessionId,
          admin,
        } = action.payload.data;
      
        state.admin = admin;
        state.accessToken = accessToken;
        state.refreshToken = refreshToken;
        state.sessionId = sessionId;
        state.isAuthenticated = true;
      
        localStorage.setItem("accessToken", accessToken);
        localStorage.setItem("refreshToken", refreshToken);
        localStorage.setItem("sessionId", sessionId);
        localStorage.setItem("admin", JSON.stringify(admin));
      })
      
      .addCase(verifyOtpThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* ================= FORGOT PASSWORD ================= */
      .addCase(forgotPasswordThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(forgotPasswordThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.message = action.payload.message;
      })
      .addCase(forgotPasswordThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* ================= RESET PASSWORD ================= */
      .addCase(resetPasswordThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resetPasswordThunk.fulfilled, (state) => {
        state.loading = false;
        state.message =
          "Password reset successful. Please login.";
      })
      .addCase(resetPasswordThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  logout,
  setTokens,
  clearMessage,
} = authSlice.actions;

export default authSlice.reducer;
