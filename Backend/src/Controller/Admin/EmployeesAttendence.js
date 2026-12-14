import Attendance from "../../Models/Attendance.js";

const getEmployeeAttendenceController = async (req, res) => {
  try {
    console.log("kapil");
    const managersAttendence = await Attendance.find().populate(
      "employee",
      "name lastName profilePicture departmentName designation",
    );
    if (!managersAttendence) {
      return res
        .status(200)
        .json({ message: "no managers attendence", success: true });
    }
    return res.status(200).json({ managersAttendence, success: true });
  } catch (error) {
    return res.status(500).json({ message: "error", error, success: false });
  }
};
export default getEmployeeAttendenceController;
