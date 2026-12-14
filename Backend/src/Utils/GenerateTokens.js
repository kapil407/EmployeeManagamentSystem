import jwt from "jsonwebtoken";
import crypto from "node:crypto";

export const ACCESS_MS = 15 * 60 * 1000;
export const REFRESH_MS = 7 * 24 * 60 * 60 * 1000;

export function verifyToken(token, type) {
  if (!token) return null;
  const secret = type === "access"
    ? process.env.accessToken_Secret
    : process.env.refreshToken_Secret;
  if (!secret) throw new Error("Missing token secret");
  try {
    const claims = jwt.verify(token, secret, { algorithms: ["HS256"] });
    if (claims.type === type && claims.sessionId && claims.userId) return claims;
  } catch (error) {
    if (!(error instanceof jwt.JsonWebTokenError)) throw error;
  }
  return null;
}

export const generateTokens = (user, sessionId) => {
  const accessToken = jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role,
      sessionId: sessionId.toString(),
      type: "access",
    },
    process.env.accessToken_Secret,
    {
      expiresIn: ACCESS_MS / 1000,
      jwtid: crypto.randomUUID(),
      algorithm: "HS256",
    }
  );

  const refreshToken = jwt.sign(
    {
      userId: user._id.toString(),
      sessionId: sessionId.toString(),
      type: "refresh",
    },
    process.env.refreshToken_Secret,
    {
      expiresIn: REFRESH_MS / 1000,
      jwtid: crypto.randomUUID(),
      algorithm: "HS256",
    }
  );

  return { accessToken, refreshToken };
};

export const hashToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};