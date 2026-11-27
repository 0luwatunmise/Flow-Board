import axios from "axios";
import { useAuthStore } from "../store/authStore";

//axios instance
const api = axios.create({ baseURL: "/api" });

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config; //holds everything needed to describe the request(url, method, data (the body), params, headers)

    const expired = error.response?.status === 401;
    const alreadyRetried = original._retry;
    const isAuthRoute = original.url.startsWith("/auth/");

    if (!expired || alreadyRetried || isAuthRoute) {
      throw error;
    }

    original._retry = true;

    try {
      // plain axios, this call skips the interceptors
      const { data } = await axios.post("/api/auth/refresh");
      useAuthStore.getState().setAuth(data.user, data.accessToken);
    } catch {
      useAuthStore.getState().clearAuth();
      throw error;
    }

    return api(original); //send the exact request again
  },
);

export default api;
