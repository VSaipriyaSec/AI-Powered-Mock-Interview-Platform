import axios from "axios";

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000",
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = 
      localStorage.getItem("token") || 
      localStorage.getItem("authToken") || 
      localStorage.getItem("accessToken") ||
      localStorage.getItem("jwt");

    // 👇 Ithu browser console-la print aagum, token iruka illaya nu paarkalam
    console.log("🔍 Checking LocalStorage Token:", token ? "Token Found!" : "❌ No Token Found!");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default axiosInstance;