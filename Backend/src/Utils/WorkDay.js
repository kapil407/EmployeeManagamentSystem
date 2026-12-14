import Attendance from "../Models/Attendance.js";
import Leave from "../Models/Leave.js";
import User from "../Models/User.js";

export const indiaDay = (now = new Date()) =>
  now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export function coversDay(date) {
  return {
    startDate: { $lte: new Date(date + "T23:59:59.999+05:30") },
    endDate: { $gte: new Date(date + "T00:00:00+05:30") },
  };
}

export async function managerFor(user) {
  if (user.role !== "MANAGER") return user.manager;
  return (await User.findOne({ role: "ADMIN" }).select("_id"))?._id;
}

export async function dayState(employee, date) {
  const [record, approved] = await Promise.all([
    Attendance.findOne({ employee, date }).lean(),
    Leave.exists({ employee, status: "Approved", ...coversDay(date) }),
  ]);
  return { record, onLeave: Boolean(approved || record?.status === "On Leave") };
}

export async function initialMode(user, date) {
  if (user.role === "ADMIN") return "WORK";
  const { record, onLeave } = await dayState(user._id, date);
  return record?.checkIn && !onLeave ? "WORK" : "PENDING";
}

export async function clearAutomaticAbsence(leave) {
  const date = indiaDay();
  if (indiaDay(leave.startDate) <= date && indiaDay(leave.endDate) >= date) {
    await Attendance.deleteOne({
      employee: leave.employee, date, status: "Absent", isAutoMarked: true, checkIn: null,
    });
  }
}
