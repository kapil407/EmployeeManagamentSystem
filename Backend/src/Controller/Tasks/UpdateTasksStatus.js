import mongoose from "mongoose";
import Task from "../../Models/Tasks.js";
import { getTaskOrganization } from "../../Utils/taskOrganization.js";

const UpdateTaskProgressController = async (req, res) => {
  try {
    const { id } = req.params;
    const { progress, remarks } = req.body ?? {};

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

    // Validate task ID

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid task ID",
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

    // Validate progress

    if (
      typeof progress !== "number" ||
      !Number.isFinite(progress) ||
      progress < 0 ||
      progress > 100
    ) {
      return res.status(400).json({
        message: "Progress must be between 0 and 100",
        success: false,
      });
    }

    // Validate remarks

    if (
      remarks !== undefined &&
      typeof remarks !== "string"
    ) {
      return res.status(400).json({
        message: "Invalid remarks",
        success: false,
      });
    }

    // Find user's assigned task

    const task = await Task.findOne({
      _id: id,
      assignedTo: user._id,
      admin: adminId,
    });

    if (!task) {
      return res.status(404).json({
        message: "Assigned task not found",
        success: false,
      });
    }

    // Prevent unauthorized status changes

    if (
      ![
        "Pending",
        "In Progress",
        "Revision Required",
        "Overdue",
      ].includes(task.status)
    ) {
      return res.status(400).json({
        message: "Task progress cannot be updated in its current status",
        success: false,
      });
    }

    // Check start date

    if (new Date(task.startDate) > new Date()) {
      return res.status(400).json({
        message: "Task has not started yet",
        success: false,
      });
    }

    // Automatically determine status

    const status =
      progress === 0
        ? "Pending"
        : "In Progress";

    // Prepare update data

    const updateData = {
      progress,
      status,
    };

    if (remarks !== undefined) {
      updateData.remarks = remarks.trim();
    }

    // Update task progress

    const updatedTask = await Task.findOneAndUpdate(
      {
        _id: id,
        assignedTo: user._id,
        admin: adminId,
        status: task.status,
        updatedAt: task.updatedAt,
      },
      {
        $set: updateData,
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate(
        "assignedTo",
        "name lastName profilePicture role designation"
      )
      .populate(
        "assignedBy",
        "name lastName profilePicture role"
      )
      .populate(
        "department",
        "departmentName departmentCode"
      );

    // Handle concurrent updates

    if (!updatedTask) {
      return res.status(409).json({
        message: "Task has changed. Please refresh and try again",
        success: false,
      });
    }

    return res.status(200).json({
      message: "Task progress updated successfully",
      success: true,

      task: {
        ...updatedTask.toObject(),

        isOverdue:
          updatedTask.status !== "Completed" &&
          new Date(updatedTask.dueDate) < new Date(),
      },

      canSubmit: updatedTask.progress === 100,
    });

  } catch (error) {
    console.log(
      "Update Task Progress Error:",
      error.message
    );

    return res.status(500).json({
      message: "Error while updating task progress",
      success: false,
    });
  }
};

export default UpdateTaskProgressController;
