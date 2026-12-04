import axios from "axios";

// A single client keeps every feature on the same API origin and cookie policy.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1",
  withCredentials: true,
  headers: { "Content-Type": "application/json" }
});

export default api;