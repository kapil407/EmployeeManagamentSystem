import mongoose from "mongoose";
import Task from "../../Models/Tasks.js";
import User from "../../Models/User.js";
import { taskAssigneeScope } from "../../Utils/taskOrganization.js";

const CreateTaskController = async (req, res) => {
  try {
    const {
      title,
      description,
      assignedTo,
      priority = "Medium",
      startDate,
      dueDate,
    } = req.body;

    const user = req.user;

    // Check authenticated user

    if (!user) {
      return res.status(401).json({
        message: "Unauthorized user",
        success: false,
      });
    }

    // Check role

    if (!["ADMIN", "MANAGER"].includes(user.role)) {
      return res.status(403).json({
        message: "You are not authorized to create tasks",
        success: false,
      });
    }

    // Validate required fields

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      !assignedTo ||
      !dueDate
    ) {
      return res.status(400).json({
        message: "All required fields must be provided",
        success: false,
      });
    }

    // Validate employee ID

    if (!mongoose.isValidObjectId(assignedTo)) {
      return res.status(400).json({
        message: "Invalid assigned user ID",
        success: false,
      });
    }

    // Validate priority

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

    // Validate dates

    const taskStartDate = startDate
      ? new Date(startDate)
      : new Date();

    const taskDueDate = new Date(dueDate);

    if (
      Number.isNaN(taskStartDate.getTime()) ||
      Number.isNaN(taskDueDate.getTime())
    ) {
      return res.status(400).json({
        message: "Invalid task dates",
        success: false,
      });
    }

    if (taskDueDate < taskStartDate) {
      return res.status(400).json({
        message: "Due date cannot be before start date",
        success: false,
      });
    }

    // Identify organization admin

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

    // Apply the same eligibility scope used by the assignee list.

    const assignedUser = await User.findOne({
      _id: assignedTo,
      ...(await taskAssigneeScope(user, adminId)),
    }).select(
      "_id name lastName role admin manager department status"
    );

    if (!assignedUser) {
      return res.status(404).json({
        message: "Assigned user not found",
        success: false,
      });
    }

    // Check inactive user

    if (assignedUser.status === "INACTIVE") {
      return res.status(400).json({
        message: "Cannot assign task to an inactive user",
        success: false,
      });
    }

    // Create task

    const task = await Task.create({
      title: title.trim(),
      description: description.trim(),

      assignedTo: assignedUser._id,
      assignedBy: user._id,

      admin: adminId,

      department: assignedUser.department,

      priority,

      status: "Pending",

      startDate: taskStartDate,
      dueDate: taskDueDate,

      progress: 0,

      completedAt: null,
    });

    // Populate task details

    await task.populate([
      {
        path: "assignedTo",
        select: "name lastName email profilePicture role designation",
      },
      {
        path: "assignedBy",
        select: "name lastName profilePicture role",
      },
      {
        path: "department",
        select: "departmentName departmentCode",
      },
    ]);

    return res.status(201).json({
      message: "Task created successfully",
      success: true,
      task,
    });

  } catch (error) {
    console.log("Create Task Error:", error.message);

    return res.status(500).json({
      message: "Error while creating task",
      success: false,
    });
  }
};

export default CreateTaskController;
