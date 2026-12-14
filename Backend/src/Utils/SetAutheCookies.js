import { ACCESS_MS, REFRESH_MS } from "./GenerateTokens.js";

function cookieOptions() {
  const production = process.env.NODE_ENV === "production" || process.env.RENDER === "true";
  return {
    httpOnly: true,
    secure: production,
    partitioned: production,
    sameSite: production ? "none" : "lax",
    path: "/",
  };
}

export function setAuthCookies(res, accessToken, refreshToken) {
  const options = cookieOptions();
  // Retire old unpartitioned cookies before setting the new pair.
  if (options.partitioned && (res.req.cookies?.accessToken || res.req.cookies?.refreshToken)) {
    clearLegacyCookies(res, options);
  }
  res.cookie("accessToken", accessToken, { ...options, maxAge: ACCESS_MS });
  res.cookie("refreshToken", refreshToken, { ...options, maxAge: REFRESH_MS });
}

function clearLegacyCookies(res, options) {
  res.clearCookie("accessToken", { ...options, partitioned: false });
  res.clearCookie("refreshToken", { ...options, partitioned: false });
}

export function clearAuthCookies(res) {
  if (cookieOptions().partitioned) clearLegacyCookies(res, cookieOptions());
  res.clearCookie("accessToken", cookieOptions());
  res.clearCookie("refreshToken", cookieOptions());
}
