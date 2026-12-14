import { clearAutomaticAbsence } from "../../Utils/WorkDay.js";
import Leave from "../../Models/Leave.js";
import User from "../../Models/User.js";

export const ApplyLeave = async (req, res) => {
  try {
    const { leaveType, startDate, endDate, totalDays, reason } = req.body;

    if (!leaveType || !startDate || !endDate || !totalDays || !reason) {
      return res.status(400).json({
        message: "All fields are required",
        success: false,
      });
    }

    const employeeId = req.user._id;

    // Find employee and associated manager
    const employee = await User.findById(employeeId);
    if (!employee) {
      return res.status(404).json({
        message: "Employee not found",
        success: false,
      });
    }

    if (!employee.manager){
      return res.status(400).json({
        message: "No manager assigned to this employee",
        success: false,
      });
    }
    const first = new Date(startDate + "T00:00:00Z");
    const last = new Date(endDate + "T23:59:59.999+05:30");
    if (!(first <= last)) {
      return res.status(400).json({ message: "Invalid leave dates", success: false });
    }

    const newApply = new Leave({
      employee: employeeId,
      manager: employee.manager,
      name:employee.name+" "+employee.lastName,
      leaveType,
      startDate: first,
      endDate: last,
      totalDays,
      reason,
      profilePicture:employee.profilePicture,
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
    console.log("Apply Leave Error:", error);

    return res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};
