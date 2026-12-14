export function serverConfig(env) {
  const port = Number(env.PORT || 5200);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Invalid PORT");
  }
  for (const key of ["mongoUrl", "accessToken_Secret", "refreshToken_Secret"]) {
    if (!env[key]?.trim()) throw new Error("Missing " + key);
  }
  if (env.NODE_ENV === "production" && env.accessToken_Secret === env.refreshToken_Secret) {
    throw new Error("Access and refresh tokens need different secrets");
  }

  const origins = new Set(["http://localhost:5173"]);
  for (const value of (env.FRONTEND_URL || "").split(",")) {
    if (!value.trim()) continue;
    const url = new URL(value.trim());
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password ||
        url.pathname !== "/" || url.search || url.hash || url.hostname.includes("*")) {
      throw new Error("FRONTEND_URL must contain exact frontend origins");
    }
    origins.add(url.origin);
  }
  return { port, origins };
}
