import mongoose from "mongoose";
import Task from "../../Models/Tasks.js";

const DeleteTaskController = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    // Check authentication

    if (!user) {
      return res.status(401).json({
        message: "Unauthorized user",
        success: false,
      });
    }

    // Check role

    if (!["ADMIN", "MANAGER"].includes(user.role)) {
      return res.status(403).json({
        message: "Access denied",
        success: false,
      });
    }

    // Validate task ID

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid task ID",
        success: false,
      });
    }

    // Identify organization

    const adminId =
      user.role === "ADMIN"
        ? user._id
        : user.admin;

    if (!adminId) {
      return res.status(403).json({
        message: "Organization not found",
        success: false,
      });
    }

    // Find task

    const task = await Task.findOne({
      _id: id,
      admin: adminId,
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
        success: false,
      });
    }

    // Manager can delete only own created tasks

    if (
      user.role === "MANAGER" &&
      String(task.assignedBy) !== String(user._id)
    ) {
      return res.status(403).json({
        message: "You can delete only your created tasks",
        success: false,
      });
    }

    // Prevent deletion of completed or submitted tasks

    if (
      ["Completed", "Under Review"].includes(task.status)
    ) {
      return res.status(400).json({
        message: "Completed or submitted tasks cannot be deleted",
        success: false,
      });
    }

    // Delete task

    const deletedTask = await Task.findOneAndDelete({
      _id: id,
      admin: adminId,
      status: task.status,
      updatedAt: task.updatedAt,

      ...(user.role === "MANAGER"
        ? { assignedBy: user._id }
        : {}),
    });

    // Handle concurrent updates

    if (!deletedTask) {
      return res.status(409).json({
        message: "Task has changed. Please refresh and try again",
        success: false,
      });
    }

    return res.status(200).json({
      message: "Task deleted successfully",
      success: true,
      taskId: deletedTask._id,
    });

  } catch (error) {
    console.log("Delete Task Error:", error.message);

    return res.status(500).json({
      message: "Error while deleting task",
      success: false,
    });
  }
};

export default DeleteTaskController;