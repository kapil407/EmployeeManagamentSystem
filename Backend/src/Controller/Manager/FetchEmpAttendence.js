import Attendance from "../../Models/Attendance.js";

const fetchEmployeeAttendence = async (req, res) => {
  try {
    const query = { manager: req.user._id };
    const { date } = req.query;
    if (date !== undefined) {
      if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return res.status(400).json({ message: "Choose a valid attendance date.", success: false });
      }
      const day = new Date(`${date}T00:00:00.000Z`);
      if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== date) {
        return res.status(400).json({ message: "Choose a valid attendance date.", success: false });
      }
      const start = day.getTime() - 19_800_000;
      query.date = { $gte: new Date(start), $lt: new Date(start + 86_400_000) };
    }
    const empAttendence = await Attendance.find(query)
      .populate("employee", "name lastName profilePicture departmentName designation");
    if (!empAttendence) {
      return res.status(200).json({
        message: "no employee attendence is found ",
      });
    }
    return res.status(200).json({
      success: true,
      empAttendence
    });

  }
   catch (error) {
    console.log("error", error);
    return res.status(500).json({
      success: false,
    });
  }
};
export default fetchEmployeeAttendence
