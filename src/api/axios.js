import axios from 'axios';
import { clearLoggedInUser, saveToken } from '../utils/auth';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL,
  withCredentials: true, // httpOnly refresh token cookie bhejne aur lene ke liye zaroori
});

// Har request ke sath localStorage wala Access Token (15m) header mein lagao
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('smilecare_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Agar 15 min baad Access Token expire ho jaaye (401), to cookie se naya token lo aur request retry karo
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isAuthRoute =
      originalRequest?.url?.includes('/auth/login') ||
      originalRequest?.url?.includes('/auth/signup') ||
      originalRequest?.url?.includes('/auth/verify-otp') ||
      originalRequest?.url?.includes('/auth/refresh');

    if (error.response?.status === 401 && !originalRequest?._retry && !isAuthRoute) {
      originalRequest._retry = true;
      try {
        const res = await axios.post(`${baseURL}/auth/refresh`, {}, { withCredentials: true });
        const newToken = res.data.token;
        saveToken(newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch {
        clearLoggedInUser();
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

export default api;

