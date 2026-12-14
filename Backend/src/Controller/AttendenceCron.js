import Leave from "../Models/Leave.js";
import { coversDay, indiaDay } from "../Utils/WorkDay.js";
import cron from "node-cron";
import User from "../Models/User.js";
import Attendance from "../Models/Attendance.js";

export async function markMissingAttendance(date) {
  const admin = await User.findOne({ role: "ADMIN" }).select("_id").lean();

  const staff = await User.find({
    role: { $in: ["EMPLOYEE", "MANAGER"] },
  })
    .select("_id role manager")
    .lean();

  if (!staff.length) return;

  const checkedInIds = await Attendance.distinct("employee", { date });
  const checkedInSet = new Set(checkedInIds.map((id) => id.toString()));

  const requests = await Leave.find({
    ...coversDay(date), status: { $in: ["Approved", "Pending"] },
  }).select("employee status").lean();
  const approved = new Set(requests.filter(r => r.status === "Approved").map(r => String(r.employee)));
  const pending = new Set(requests.filter(r => r.status === "Pending").map(r => String(r.employee)));
  const records = staff
    .filter(user => !pending.has(String(user._id)) || approved.has(String(user._id)))
    .filter((user) => !checkedInSet.has(user._id.toString()))
    .map((user) => ({
      employee: user._id,
      manager: user.role === "EMPLOYEE" ? user.manager : admin?._id,
      date,
      checkIn: null,
      checkOut: null,
      workingHours: 0,
      isAutoMarked: true,
      status: approved.has(String(user._id)) ? "On Leave" : "Absent",
    }));

  if (records.length > 0) {
    await Attendance.insertMany(records, { ordered: false });
  }
}

const InitAttendanceCrons = () => {
  // Only an actual check-in counts as work. Pending requests wait for review.
  cron.schedule(
    "5 14 * * 1-5",
    async () => {
      try {
        await markMissingAttendance(indiaDay());
      } catch (error) {
        console.error("2:05 PM Absent cron error:", error);
      }
    },
    {
      timezone: "Asia/Kolkata",
    }
  );

  // CRON 2: 6:15 PM IST (Mon-Fri)
  // Jo employee logout karna bhool gaye ("In-Progress"), unhe Half-Day mark karo
  cron.schedule(
    "15 18 * * 1-5",
    async () => {
      try {
        const date = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Kolkata",
        }).format(new Date());

        const result = await Attendance.updateMany(
          {
            date,
            status: "In-Progress",
          },
          {
            $set: {
              status: "Half-Day",
            },
          }
        );

        console.log(
          `[${date}] 6:15 PM Cron: Marked ${result.modifiedCount} forgotten logouts as Half-Day.`
        );
      } catch (error) {
        console.error("6:15 PM Half-Day cron error:", error);
      }
    },
    {
      timezone: "Asia/Kolkata",
    }
  );
};

export default InitAttendanceCrons;