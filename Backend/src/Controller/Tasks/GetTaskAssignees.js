import User from "../../Models/User.js";
import { taskAssigneeScope } from "../../Utils/taskOrganization.js";

export default async function GetTaskAssignees(req, res) {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ success: false, message: "Unauthorized user" });
  }

  if (!["ADMIN", "MANAGER"].includes(user.role)) {
    return res.status(403).json({ success: false, message: "Access denied" });
  }

  const isAdmin = user.role === "ADMIN";
  const admin = isAdmin ? user._id : user.admin;
  if (!admin) {
    return res.status(403).json({ success: false, message: "Organization not found" });
  }

  try {
    const assignees = await User.find({
      status: { $ne: "INACTIVE" },
      ...(await taskAssigneeScope(user, admin)),
    })
      .select("name lastName role employeeId designation")
      .sort({ name: 1, lastName: 1, _id: 1 })
      .lean();

    return res.json({ success: true, assignees });
  } catch (error) {
    console.error("Get task assignees:", error.message);
    return res.status(500).json({ success: false, message: "Could not load assignees" });
  }
}
