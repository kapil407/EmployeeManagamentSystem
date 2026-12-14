import { indiaDay, initialMode } from "../../Utils/WorkDay.js";
import { randomUUID } from "node:crypto";
import Session from "../../Models/Session.js";
import { generateTokens, hashToken, REFRESH_MS, verifyToken } from "../../Utils/GenerateTokens.js";

const limitFor = role => role === "ADMIN" ? 2 : 3;
const active = user => ({ user, slot: { $exists: true }, expiresAt: { $gt: new Date() } });

function describeDevice(req) {
  const platform = req.get("X-Mobile-Platform");
  const ipAddress = req.ip?.replace(/^::ffff:/, "");
  if (platform === "android" || platform === "ios") {
    return { browser: "EmpManage", deviceName: platform === "android" ? "Android" : "iOS", ipAddress };
  }
  const ua = req.get("user-agent") || "";
  const browser = [
    [/Edg(?:e|A|iOS)?\//, "Edge"], [/OPR\//, "Opera"], [/SamsungBrowser/, "Samsung Internet"],
    [/Chrome|CriOS/, "Chrome"], [/Firefox|FxiOS/, "Firefox"], [/Safari/, "Safari"],
  ].find(([pattern]) => pattern.test(ua))?.[1] || "Browser";
  const deviceName = [
    [/iPhone/, "iPhone"], [/iPad/, "iPad"], [/Android/, "Android"],
    [/Windows/, "Windows"], [/Macintosh/, "Mac"], [/CrOS/, "ChromeOS"], [/Linux/, "Linux"],
  ].find(([pattern]) => pattern.test(ua))?.[1] || "Unknown device";
  return { browser, deviceName, ipAddress };
}

function deviceList(user, sessions, currentId) {
  return {
    limit: limitFor(user.role),
    devices: sessions.map(({ sessionId, browser, deviceName, ipAddress, createdAt, lastActiveAt }) => ({
      id: sessionId, current: currentId === sessionId,
      browser, deviceName, ipAddress, createdAt, lastActiveAt,
    })),
  };
}

export async function startSession(req, res, user) {
  await Session.init();
  const limit = limitFor(user.role);
  const token = req.cookies?.refreshToken;
  const claims = verifyToken(token, "refresh");
  const selected = req.body.replaceSessionId;

  for (let attempt = 0; attempt <= limit; attempt++) {
    const sessions = await Session.find(active(user._id)).select("+refreshHash").sort("-lastActiveAt");
    const current = claims && sessions.find(s =>
      s.sessionId === claims.sessionId && s.refreshHash === hashToken(token));
    let target = current;
    if (!current && sessions.length >= limit) {
      target = sessions.find(s => s.sessionId === selected);
      if (!target || sessions.length > limit) {
        res.status(409).json({
          success: false, code: "DEVICE_LIMIT",
          message: "Choose a device to sign out before continuing.",
          ...deviceList(user, sessions),
        });
        return null;
      }
    }

    const slot = target?.slot ?? Array.from({ length: limit }, (_, i) => i)
      .find(i => !sessions.some(s => s.slot === i));
    const sessionId = randomUUID();
    const tokens = generateTokens(user, sessionId);
    const now = new Date();
    const date = indiaDay(now);
    const mode = await initialMode(user, date);
    const data = {
      mode, workDate: mode === "WORK" ? date : null,
      sessionId, loginAlerts: [], ...describeDevice(req), createdAt: now, lastActiveAt: now,
      refreshHash: hashToken(tokens.refreshToken),
      expiresAt: new Date(Date.now() + REFRESH_MS),
    };
    try {
      // Replace only the selected session, never a newer occupant of its slot.
      const result = await Session.updateOne({
        user: user._id, slot,
        ...(target ? { sessionId: target.sessionId } : { expiresAt: { $lte: now } }),
      }, { $set: data }, { upsert: !target });
      if (result.modifiedCount || result.upsertedCount) {
        // Keep a warning even if the new device signs out before the next check.
        const alert = { id: sessionId, ...describeDevice(req), createdAt: now };
        await Session.updateMany(
          { ...active(user._id), sessionId: { $ne: sessionId }, createdAt: { $lte: now } },
          { $push: { loginAlerts: { $each: [alert], $slice: -5 } } },
        ).catch(error => console.error("Login alert failed", error.message));
        return { ...tokens, mode, sessionId };
      }
    } catch (error) {
      if (error.code !== 11000) throw error;
    }
  }
  res.status(409).json({ success: false, message: "Sessions changed. Please try again." });
  return null;
}

export async function listDevices(req, res) {
  const sessions = await Session.find(active(req.userId)).sort("-lastActiveAt");
  const current = sessions.find(session => session.sessionId === req.sessionId);
  res.set("Cache-Control", "no-store").json({
    ...deviceList(req.user, sessions, req.sessionId),
    alerts: current?.loginAlerts || [],
    mode: req.mode,
  });
}

export async function revokeDevice(req, res) {
  if (req.params.id === req.sessionId) {
    return res.status(400).json({ message: "Use Logout for this device." });
  }
  const result = await Session.deleteOne({ user: req.userId, sessionId: req.params.id });
  if (!result.deletedCount) return res.status(404).json({ message: "Session no longer active." });
  return res.json({ success: true });
}
