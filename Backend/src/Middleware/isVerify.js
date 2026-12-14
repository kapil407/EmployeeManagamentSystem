import { indiaDay } from "../Utils/WorkDay.js";
import User from "../Models/User.js";
import Session from "../Models/Session.js";
import { verifyToken } from "../Utils/GenerateTokens.js";

export async function verifySession(req, res, next, allowed = null) {
  const unauthorized = () => res.status(401).json({
    success: false, code: "ACCESS_REQUIRED", message: "Authentication required",
  });
  try {
    const claims = verifyToken(req.cookies?.accessToken, "access");
    if (!claims) return unauthorized();

    const [session, user] = await Promise.all([
      Session.findOne({
        sessionId: claims.sessionId,
        user: claims.userId,
        expiresAt: { $gt: new Date() },
      }).select("lastActiveAt mode workDate"),
      User.findById(claims.userId),
    ]);
    if (!session || !user) return unauthorized();
    req.mode = user.role === "ADMIN" ? "WORK" : session.mode;
    if (user.role !== "ADMIN" && req.mode === "WORK" && session.workDate !== indiaDay()) {
      req.mode = "PENDING";
    }
    if (allowed && !allowed.includes(req.mode)) {
      return res.status(403).json({ code: "MODE_REQUIRED", mode: req.mode, message: "Choose a session mode first." });
    }
    req.sessionId = claims.sessionId;
    if (req.path !== "/sessions" && Date.now() - session.lastActiveAt.getTime() >= 60000) {
      await Session.updateOne({ sessionId: claims.sessionId, user: claims.userId },
        { $max: { lastActiveAt: new Date() } });
    }
    req.user = user;
    req.userId = claims.userId;
  } catch {
    return res.status(500).json({ success: false, message: "Authentication failed" });
  }
  return next();
}

export const allowLeave = (req, res, next) => verifySession(req, res, next, ["WORK", "LEAVE"]);

export default function isVerify(req, res, next) {
  return verifySession(req, res, next, ["WORK"]);
}
