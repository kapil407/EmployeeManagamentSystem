export const API_END_POINT = new URL(
  import.meta.env?.VITE_API_URL?.trim() || "http://localhost:5200",
).origin;
