import mongoose from "mongoose";
import Task from "../../Models/Tasks.js";

const UpdateTaskController = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      title,
      description,
      priority,
      startDate,
      dueDate,
    } = req.body;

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

    // Manager can update only own created tasks

    if (
      user.role === "MANAGER" &&
      String(task.assignedBy) !== String(user._id)
    ) {
      return res.status(403).json({
        message: "You can update only your created tasks",
        success: false,
      });
    }

    // Prevent editing completed or submitted tasks

    if (
      ["Completed", "Under Review"].includes(task.status)
    ) {
      return res.status(400).json({
        message: "Completed or submitted tasks cannot be edited",
        success: false,
      });
    }

    // Fields to update

    const updateData = {};

    // Update title

    if (title !== undefined) {
      if (
        typeof title !== "string" ||
        !title.trim()
      ) {
        return res.status(400).json({
          message: "Task title cannot be empty",
          success: false,
        });
      }

      updateData.title = title.trim();
    }

    // Update description

    if (description !== undefined) {
      if (
        typeof description !== "string" ||
        !description.trim()
      ) {
        return res.status(400).json({
          message: "Description cannot be empty",
          success: false,
        });
      }

      updateData.description = description.trim();
    }

    // Update priority

    if (priority !== undefined) {
      const validPriorities = [
        "Low",
        "Medium",
        "High",
        "Urgent",
      ];

      if (!validPriorities.includes(priority)) {
        return res.status(400).json({
          message: "Invalid task priority",
          success: false,
        });
      }

      updateData.priority = priority;
    }

    // Update start date

    if (startDate !== undefined) {
      if (!startDate) {
        return res.status(400).json({
          message: "Start date is required",
          success: false,
        });
      }

      const parsedStartDate = new Date(startDate);

      if (Number.isNaN(parsedStartDate.getTime())) {
        return res.status(400).json({
          message: "Invalid start date",
          success: false,
        });
      }

      updateData.startDate = parsedStartDate;
    }

    // Update due date

    if (dueDate !== undefined) {
      if (!dueDate) {
        return res.status(400).json({
          message: "Due date is required",
          success: false,
        });
      }

      const parsedDueDate = new Date(dueDate);

      if (Number.isNaN(parsedDueDate.getTime())) {
        return res.status(400).json({
          message: "Invalid due date",
          success: false,
        });
      }

      updateData.dueDate = parsedDueDate;
    }

    // Validate final dates

    const finalStartDate =
      updateData.startDate ?? task.startDate;

    const finalDueDate =
      updateData.dueDate ?? task.dueDate;

    if (finalDueDate < finalStartDate) {
      return res.status(400).json({
        message: "Due date cannot be before start date",
        success: false,
      });
    }

    // Check if update data exists

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "No fields provided for update",
        success: false,
      });
    }

    // Update task

    const updatedTask = await Task.findOneAndUpdate(
      {
        _id: id,
        admin: adminId,
        status: task.status,
        updatedAt: task.updatedAt,

        ...(user.role === "MANAGER"
          ? { assignedBy: user._id }
          : {}),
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
        "name lastName email profilePicture role designation employeeId"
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

    if (!updatedTask) {
      return res.status(409).json({
        message: "Task has changed. Please refresh and try again",
        success: false,
      });
    }

    return res.status(200).json({
      message: "Task updated successfully",
      success: true,
      task: {
        ...updatedTask.toObject(),

        isOverdue:
          updatedTask.status !== "Completed" &&
          new Date(updatedTask.dueDate) < new Date(),
      },
    });

  } catch (error) {
    console.log("Update Task Error:", error.message);

    return res.status(500).json({
      message: "Error while updating task",
      success: false,
    });
  }
};

export default UpdateTaskController;