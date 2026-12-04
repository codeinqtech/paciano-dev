import axios from "axios";
import { getApiBaseUrl } from "@/lib/apiBase";
import {
  getAuthToken,
  notifyAuthExpired,
  setAuthToken,
} from "@/lib/adminAuthStorage";

const api = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    Accept: "application/json",
  },
  timeout: 120000,
});

// Automatically attach admin authentication token
api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle unauthorized responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      setAuthToken(null);
      notifyAuthExpired();
    }

    return Promise.reject(error);
  }
);

export default api;
