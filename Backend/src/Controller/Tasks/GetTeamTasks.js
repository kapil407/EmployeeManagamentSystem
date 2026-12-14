import Task from "../../Models/Tasks.js";
import User from "../../Models/User.js";
import { taskTeamMemberScope } from "../../Utils/taskOrganization.js";

const GetTeamTasksController = async (req, res) => {
  try {
    const user = req.user;

    // Check authentication

    if (!user) {
      return res.status(401).json({
        message: "Unauthorized user",
        success: false,
      });
    }

    // Check role

    if (user.role !== "MANAGER") {
      return res.status(403).json({
        message: "Access denied",
        success: false,
      });
    }

    // Check organization

    if (!user.admin) {
      return res.status(403).json({
        message: "Organization not found",
        success: false,
      });
    }

    // Find all team employees

    const teamMembers = await User.find(taskTeamMemberScope(user._id, user.admin)).select("_id");

    // Extract employee IDs

    const employeeIds = teamMembers.map(
      (employee) => employee._id
    );

    // Fetch all team tasks

    const tasks = await Task.find({
      admin: user.admin,

      $or: [
        { assignedTo: { $in: employeeIds } },
        { assignedBy: user._id },
      ],
    })
      .populate(
        "assignedTo",
        "name lastName email profilePicture role designation employeeId departmentName"
      )
      .populate(
        "assignedBy",
        "name lastName profilePicture role designation"
      )
      .populate(
        "department",
        "departmentName departmentCode"
      )
      .populate(
        "reviewedBy",
        "name lastName profilePicture role"
      )
      .sort({ createdAt: -1 })
      .lean();

    // Calculate overdue tasks

    const now = new Date();

    const teamTasks = tasks.map((task) => ({
      ...task,

      isOverdue:
        task.status !== "Completed" &&
        new Date(task.dueDate) < now,
    }));

    return res.status(200).json({
      message: "Team tasks fetched successfully",
      success: true,
      totalTasks: teamTasks.length,
      tasks: teamTasks,
    });

  } catch (error) {
    console.log("Get Team Tasks Error:", error.message);

    return res.status(500).json({
      message: "Error while fetching team tasks",
      success: false,
    });
  }
};

export default GetTeamTasksController;
