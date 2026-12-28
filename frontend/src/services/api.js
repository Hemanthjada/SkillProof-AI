
import axios from "axios";

const API = axios.create({
  baseURL: "https://skill-proof-ai-backend-2026.vercel.app",
  headers: {
    "Content-Type": "application/json",
  },
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default API;
