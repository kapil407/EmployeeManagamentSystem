import mongoose from "mongoose";
import Task from "../../Models/Tasks.js";

const GetAllTasksController = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        message: "Unauthorized user",
        success: false,
      });
    }

    if (user.role !== "ADMIN") {
      return res.status(403).json({
        message: "Access denied",
        success: false,
      });
    }

    const { assignedTo } = req.query;
    if (assignedTo !== undefined &&
        (typeof assignedTo !== "string" || !mongoose.isObjectIdOrHexString(assignedTo))) {
      return res.status(400).json({ success: false, message: "Invalid assignee ID" });
    }

    const tasks = await Task.find({
      admin: user._id,
      ...(assignedTo && { assignedTo }),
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

    const now = new Date();

    const allTasks = tasks.map((task) => ({
      ...task,

      isOverdue:
        task.status !== "Completed" &&
        new Date(task.dueDate) < now,
    }));

    return res.status(200).json({
      message: "All tasks fetched successfully",
      success: true,
      totalTasks: allTasks.length,
      tasks: allTasks,
    });

  } catch (error) {
    console.log("Get All Tasks Error:", error.message);

    return res.status(500).json({
      message: "Error while fetching tasks",
      success: false,
    });
  }
};

export default GetAllTasksController;
