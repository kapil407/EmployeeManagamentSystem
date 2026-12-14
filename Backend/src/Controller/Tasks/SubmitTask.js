import mongoose from "mongoose";
import Task from "../../Models/Tasks.js";
import { getTaskOrganization } from "../../Utils/taskOrganization.js";

const SubmitTaskController = async (req, res) => {
  try {
    const { id } = req.params;
    const { remarks, markComplete = false } = req.body ?? {};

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

    if (typeof markComplete !== "boolean") {
      return res.status(400).json({
        message: "markComplete must be a boolean",
        success: false,
      });
    }

    // Find assigned task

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

    // Check task status

    if (
      ![
        "In Progress",
        "Revision Required",
        "Overdue",
      ].includes(task.status) && !(markComplete && task.status === "Pending")
    ) {
      return res.status(400).json({
        message: "Task cannot be submitted in its current status",
        success: false,
      });
    }

    // Check task progress

    if (!markComplete && task.progress !== 100) {
      return res.status(400).json({
        message: "Complete 100% progress before submitting",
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

    // Prepare submission data

    const updateData = {
      status: "Under Review",
      progress: 100,
      submittedAt: new Date(),
      completedAt: null,
    };

    if (remarks !== undefined) {
      updateData.remarks = remarks.trim();
    }

    // Submit task for review

    const submittedTask = await Task.findOneAndUpdate(
      {
        _id: id,
        assignedTo: user._id,
        admin: adminId,
        status: task.status,
        progress: task.progress,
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
      )
      .populate(
        "reviewedBy",
        "name lastName profilePicture role"
      );

    // Handle concurrent updates

    if (!submittedTask) {
      return res.status(409).json({
        message: "Task has changed. Please refresh and try again",
        success: false,
      });
    }

    return res.status(200).json({
      message: "Task submitted for review successfully",
      success: true,

      task: {
        ...submittedTask.toObject(),

        isOverdue:
          new Date(submittedTask.dueDate) < new Date(),
      },
    });

  } catch (error) {
    console.log("Submit Task Error:", error.message);

    return res.status(500).json({
      message: "Error while submitting task",
      success: false,
    });
  }
};

export default SubmitTaskController;
