import Leave from "../../Models/Leave.js";
import Attendance from "../../Models/Attendance.js";
import { coversDay, indiaDay } from "../../Utils/WorkDay.js";

async function reconcileLeave(leave) {
  const now = new Date();
  const today = indiaDay(now);
  const end = indiaDay(leave.endDate);
  const day = new Date(indiaDay(leave.startDate));
  const employee = leave.employee;
  // Future dates are handled by the daily attendance job.
  while (indiaDay(day) <= end && indiaDay(day) <= today) {
    const date = indiaDay(day);
    const weekday = day.getUTCDay();
    day.setUTCDate(day.getUTCDate() + 1);
    const requests = await Leave.find({
      employee, ...coversDay(date), status: { $in: ["Approved", "Pending"] },
    }).select("status").lean();
    const approved = requests.some(request => request.status === "Approved");
    const afterCutoff = now >= new Date(date + "T14:05:00+05:30");
    const absent = !requests.length && afterCutoff && weekday !== 0 && weekday !== 6;

    // A leave decision must never erase a real check-in.
    if (!approved && !absent) {
      await Attendance.deleteOne({ employee, date, checkIn: null, status: "On Leave" });
      continue;
    }
    try {
      await Attendance.updateOne(
        { employee, date, checkIn: null },
        { $set: { status: approved ? "On Leave" : "Absent",
          manager: leave.manager || leave.admin, isAutoMarked: true } },
        { upsert: true },
      );
    } catch (error) {
      if (error.code !== 11000 || !await Attendance.exists({ employee, date, checkIn: { $ne: null } })) {
        throw error;
      }
    }
  }
}

export default async function updateLeaveStatus(req, res) {
  const { id, status } = req.body;
  if (!["Approved", "Rejected"].includes(status)) {
    return res.status(400).json({ success: false, message: "Invalid decision" });
  }
  const leave = await Leave.findOneAndUpdate(
    { _id: id, ...(req.user.role === "MANAGER" && { manager: req.userId }) },
    { $set: { status, reviewedAt: new Date(), reviewedBy: req.userId } },
    { returnDocument: "after" },
  );
  if (!leave) return res.status(404).json({ success: false, message: "Leave not found" });
  await reconcileLeave(leave);
  return res.json({ success: true, message: "Leave updated", LeaveData: leave });
}
