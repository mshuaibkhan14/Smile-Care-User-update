import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL,
  withCredentials: true, // httpOnly refresh token cookie ke liye zaroori
});

// Har request ke sath Admin ka Access Token attach karo
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('smilecare_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Agar 15 min baad token expire ho (401), to cookie se refresh karke request retry karo
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isAuthRoute =
      originalRequest?.url?.includes('/auth/login') ||
      originalRequest?.url?.includes('/auth/refresh');

    if (error.response?.status === 401 && !originalRequest?._retry && !isAuthRoute) {
      originalRequest._retry = true;
      try {
        const res = await axios.post(`${baseURL}/auth/refresh`, {}, { withCredentials: true });
        const newToken = res.data.token;
        localStorage.setItem('smilecare_admin_token', newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch {
        localStorage.removeItem('smilecare_admin_token');
        localStorage.removeItem('smilecare_admin_user');
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
