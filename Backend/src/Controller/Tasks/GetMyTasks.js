import Task from "../../Models/Tasks.js";
import { getTaskOrganization } from "../../Utils/taskOrganization.js";

const GetMyTasksController = async (req, res) => {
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

    if (!["MANAGER", "EMPLOYEE"].includes(user.role)) {
      return res.status(403).json({
        message: "Access denied",
        success: false,
      });
    }

    // Check organization

    const adminId = await getTaskOrganization(user);
    if (!adminId) {
      return res.status(403).json({
        message: "Organization not found",
        success: false,
      });
    }

    // Fetch assigned tasks

    const tasks = await Task.find({
      assignedTo: user._id,
      admin: adminId,
    })
      .populate(
        "assignedBy",
        "name lastName email profilePicture role designation"
      )
      .populate(
        "assignedTo",
        "name lastName profilePicture role employeeId designation"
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

    const myTasks = tasks.map((task) => ({
      ...task,

      isOverdue:
        task.status !== "Completed" &&
        new Date(task.dueDate) < now,
    }));

    // Task statistics

    const statistics = {
      totalTasks: myTasks.length,

      pending: myTasks.filter(
        (task) => task.status === "Pending"
      ).length,

      inProgress: myTasks.filter(
        (task) => task.status === "In Progress"
      ).length,

      underReview: myTasks.filter(
        (task) => task.status === "Under Review"
      ).length,

      revisionRequired: myTasks.filter(
        (task) => task.status === "Revision Required"
      ).length,

      completed: myTasks.filter(
        (task) => task.status === "Completed"
      ).length,

      overdue: myTasks.filter(
        (task) => task.isOverdue
      ).length,
    };

    // Calculate completion percentage

    const completionPercentage = myTasks.length
      ? Math.round(
          (statistics.completed / myTasks.length) * 100
        )
      : 0;

    return res.status(200).json({
      message: "My tasks fetched successfully",
      success: true,
      tasks: myTasks,
      statistics,
      completionPercentage,
    });

  } catch (error) {
    console.log("Get My Tasks Error:", error.message);

    return res.status(500).json({
      message: "Error while fetching my tasks",
      success: false,
    });
  }
};

export default GetMyTasksController;
