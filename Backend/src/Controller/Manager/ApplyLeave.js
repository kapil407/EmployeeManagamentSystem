import { clearAutomaticAbsence } from "../../Utils/WorkDay.js";
import Leave from "../../Models/Leave.js";
import User from "../../Models/User.js";

const ApplyLeave = async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason, totalDays } = req.body;

    if (!leaveType || !startDate || !endDate || !totalDays || !reason) {
      return res.status(400).json({
        message: "All fields are required",
        success: false,
      });
    }

    const userId = req.user?._id;
    if (!userId) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    const Admin = await User.findOne({ role: "ADMIN" });

    const first = new Date(startDate + "T00:00:00Z");
    const last = new Date(endDate + "T23:59:59.999+05:30");
    if (!(first <= last)) {
      return res.status(400).json({ message: "Invalid leave dates", success: false });
    }

    const newApply = new Leave({
      employee: userId,
      manager: req.user.manager || null,
      admin: Admin?._id || null,
      name: `${req.user.name} ${req.user.lastName || ""}`.trim(),
      leaveType,
      startDate: first,
      endDate: last,
      totalDays,
      reason,
      status: "Pending",
    });

    await newApply.save();
    await clearAutomaticAbsence(newApply);

    return res.status(201).json({
      message: "Leave applied successfully",
      success: true,
      newApply,
    });
  } catch (error) {
    console.log("APPLY LEAVE ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export default ApplyLeave;