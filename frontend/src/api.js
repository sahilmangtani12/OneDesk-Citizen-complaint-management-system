// Base URL of the backend API.
// In production the backend serves this app, so the default "/api" is same-origin.
// In dev, vite.config.js proxies "/api" to the backend on port 3000.
export const API = import.meta.env.VITE_API_URL || "/api";
