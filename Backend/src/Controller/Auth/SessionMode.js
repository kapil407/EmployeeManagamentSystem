import Session from "../../Models/Session.js";
import Attendance from "../../Models/Attendance.js";
import { dayState, indiaDay, managerFor } from "../../Utils/WorkDay.js";

export async function getMode(req, res) {
  const { onLeave, record } = await dayState(req.userId, indiaDay());
  res.set("Cache-Control", "no-store").json({ mode: req.mode, onLeave, hasCheckIn: Boolean(record?.checkIn) });
}

export async function chooseMode(req, res) {
  const mode = req.body?.mode;
  if (!["WORK", "LEAVE"].includes(mode) || req.user.role === "ADMIN") {
    return res.status(400).json({ message: "Invalid session mode." });
  }
  if (req.mode === "WORK" && mode !== "WORK") {
    return res.status(409).json({ message: "Work has already started.", mode: "WORK" });
  }

  const now = new Date();
  const date = indiaDay(now);
  if (mode === "WORK") {
    const { onLeave, record } = await dayState(req.userId, date);
    if (onLeave) {
      return res.status(409).json({ message: "You have approved leave today.", onLeave: true });
    }
    if (!record?.checkIn) {
      // The unique employee/date index keeps simultaneous starts on one check-in.
      const manager = await managerFor(req.user);
      try {
        await Attendance.updateOne(
          { employee: req.userId, date, checkIn: null, status: { $ne: "On Leave" } },
          { $set: { manager, checkIn: now, checkOut: null, status: "In-Progress", isAutoMarked: false } },
          { upsert: true },
        );
      } catch (error) {
        if (error.code !== 11000) throw error;
        const latest = await dayState(req.userId, date);
        if (latest.onLeave || !latest.record?.checkIn) {
          return res.status(409).json({ message: "Attendance changed. Please try again." });
        }
      }
    }
  }

  const result = await Session.updateOne(
    { user: req.userId, sessionId: req.sessionId, expiresAt: { $gt: now },
      ...(mode === "LEAVE" && { $or: [{ mode: { $ne: "WORK" } }, { workDate: { $ne: date } }] }) },
    { $set: { mode, workDate: mode === "WORK" ? date : null } },
  );
  if (!result.matchedCount) {
    return res.status(409).json({ message: "Session changed. Please reload." });
  }
  return res.json({ mode });
}

