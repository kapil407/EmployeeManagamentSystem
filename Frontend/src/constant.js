export const API_END_POINT = new URL(
  import.meta.env?.VITE_API_URL?.trim() || "https://ems-backend-fabj.onrender.com",
).origin;
