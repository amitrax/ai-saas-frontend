import axios from "axios";
import BASE_URL from "@/utils/api";

const API_BASE_URL = `${BASE_URL}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT token to every request automatically
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 responses globally (auto-logout)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

// --- Auth APIs ---
export const signupAPI = (data) => api.post("/auth/signup", data);
export const loginAPI = (data) => api.post("/auth/login", data);
export const sendOtpAPI = (data) => api.post("/auth/send-otp", data);
export const verifyOtpAPI = (data) => api.post("/auth/verify-otp", data);
export const forgotPasswordAPI = (data) => api.post("/auth/forgot-password", data);
export const resetPasswordAPI = (data) => api.post("/auth/reset-password", data);

/**
 * Initiates the Google OAuth 2.0 flow.
 * Redirects the browser to the backend which then redirects to Google's
 * official login/consent page. Google handles all authentication, including
 * 2-Step Verification (prompts, OTP, passkeys, authenticator).
 */
export const googleLoginAPI = () => {
  if (typeof window !== "undefined") {
    window.location.href = `${API_BASE_URL}/auth/google/login`;
  }
};

// --- User APIs ---
export const getProfileAPI = () => api.get("/user/profile");
export const getActivityAPI = () => api.get("/user/activity");
export const getChatHistoryAPI = () => api.get("/user/chat-history");
export const clearChatHistoryAPI = () => api.delete("/user/chat-history");
export const updateNameAPI = (data) => api.post("/user/update-name", data);
export const updateAvatarAPI = (data) => api.post("/user/update-avatar", data);

// --- File Upload API ---
export const uploadFileAPI = (formData, onUploadProgress) => 
  api.post("/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress
  });

// --- AI APIs ---
export const chatAPI = (message) => api.post("/ai/chat", { message });
export const generateImageAPI = (prompt) => api.post("/ai/image", { prompt });
export const generateResumeAPI = (data) => api.post("/ai/resume", data);
export const generateScoreAPI = (data) => api.post("/ai/score", data);
export const atsScoreAPI = (formData) =>
  api.post("/ai/ats-score", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

// --- Health ---
export const healthCheckAPI = () => api.get("/health");

export default api;

