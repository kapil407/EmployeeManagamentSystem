import mongoose from "mongoose";
import Task from "../../Models/Tasks.js";
import User from "../../Models/User.js";
import { taskTeamMemberScope } from "../../Utils/taskOrganization.js";

const ReviewTaskController = async (req, res) => {
  try {
    const { id } = req.params;

    const { status, reviewRemark } = req.body ?? {};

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

    // Validate review status

    if (
      !["Completed", "Revision Required"].includes(status)
    ) {
      return res.status(400).json({
        message: "Invalid review status",
        success: false,
      });
    }

    // Validate review remarks

    if (
      reviewRemark !== undefined &&
      typeof reviewRemark !== "string"
    ) {
      return res.status(400).json({
        message: "Invalid review remark",
        success: false,
      });
    }

    // Remark is required for revision

    if (
      status === "Revision Required" &&
      !reviewRemark?.trim()
    ) {
      return res.status(400).json({
        message: "Review remark is required for revision",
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

    if (
      user.role === "MANAGER" &&
      String(task.assignedBy) !== String(user._id)
    ) {
      const teamMember = await User.exists({
        _id: task.assignedTo,
        ...taskTeamMemberScope(user._id, adminId),
      });

      if (!teamMember) {
        return res.status(403).json({
          message: "You can review only tasks you created or tasks assigned to your team",
          success: false,
        });
      }
    }

    // Prevent self-review

    if (
      String(task.assignedTo) === String(user._id)
    ) {
      return res.status(403).json({
        message: "You cannot review your own assigned task",
        success: false,
      });
    }

    // Check task status

    if (task.status !== "Under Review") {
      return res.status(400).json({
        message: "Task is not submitted for review",
        success: false,
      });
    }

    // Check progress

    if (task.progress !== 100) {
      return res.status(400).json({
        message: "Task progress must be 100%",
        success: false,
      });
    }

    // Prepare review data

    const now = new Date();

    const updateData = {
      status,

      reviewedBy: user._id,

      reviewedAt: now,

      reviewRemark: reviewRemark?.trim() || "",

      completedAt:
        status === "Completed"
          ? now
          : null,
    };

    // Update task

    const reviewedTask = await Task.findOneAndUpdate(
      {
        _id: id,
        admin: adminId,
        status: "Under Review",
        progress: 100,
        assignedTo: task.assignedTo,
        assignedBy: task.assignedBy,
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
        "name lastName email profilePicture role designation"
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

    if (!reviewedTask) {
      return res.status(409).json({
        message: "Task has changed. Please refresh and try again",
        success: false,
      });
    }

    return res.status(200).json({
      message:
        status === "Completed"
          ? "Task approved successfully"
          : "Task sent back for revision",

      success: true,

      task: {
        ...reviewedTask.toObject(),

        isOverdue:
          reviewedTask.status !== "Completed" &&
          new Date(reviewedTask.dueDate) < new Date(),
      },
    });

  } catch (error) {
    console.log("Review Task Error:", error.message);

    return res.status(500).json({
      message: "Error while reviewing task",
      success: false,
    });
  }
};

export default ReviewTaskController;
