import { ACCESS_MS, REFRESH_MS } from "./GenerateTokens.js";

function cookieOptions() {
  const production = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: production,
    sameSite: production ? "none" : "lax",
    path: "/",
  };
}

export function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie("accessToken", accessToken, { ...cookieOptions(), maxAge: ACCESS_MS });
  res.cookie("refreshToken", refreshToken, { ...cookieOptions(), maxAge: REFRESH_MS });
}

export function clearAuthCookies(res) {
  res.clearCookie("accessToken", cookieOptions());
  res.clearCookie("refreshToken", cookieOptions());
}
