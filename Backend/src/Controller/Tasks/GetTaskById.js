import mongoose from "mongoose";
import Task from "../../Models/Tasks.js";
import User from "../../Models/User.js";
import { getTaskOrganization, taskTeamMemberScope } from "../../Utils/taskOrganization.js";

const GetTaskByIdController = async (req, res) => {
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

    // Validate role

    if (!["ADMIN", "MANAGER", "EMPLOYEE"].includes(user.role)) {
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

    const adminId = await getTaskOrganization(user);

    if (!adminId) {
      return res.status(403).json({
        message: "Organization not found",
        success: false,
      });
    }

    // Find task within organization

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

    // Employee authorization

    if (user.role === "EMPLOYEE") {
      if (String(task.assignedTo) !== String(user._id)) {
        return res.status(403).json({
          message: "You cannot access this task",
          success: false,
        });
      }
    }

    // Manager authorization

    if (user.role === "MANAGER") {
      const isAssignedToMe =
        String(task.assignedTo) === String(user._id);

      const isCreatedByMe =
        String(task.assignedBy) === String(user._id);

      if (!isAssignedToMe && !isCreatedByMe) {

        const teamMember = await User.exists({
          _id: task.assignedTo,
          ...taskTeamMemberScope(user._id, adminId),
        });

        if (!teamMember) {
          return res.status(403).json({
            message: "You cannot access this task",
            success: false,
          });
        }
      }
    }

    // Populate task details

    await task.populate([
      {
        path: "assignedTo",
        select:
          "name lastName email profilePicture role designation employeeId departmentName",
      },
      {
        path: "assignedBy",
        select:
          "name lastName email profilePicture role designation",
      },
      {
        path: "department",
        select:
          "departmentName departmentCode",
      },
      {
        path: "reviewedBy",
        select:
          "name lastName profilePicture role",
      },
    ]);

    // Calculate overdue status

    const taskDetails = {
      ...task.toObject(),

      isOverdue:
        task.status !== "Completed" &&
        new Date(task.dueDate) < new Date(),
    };

    return res.status(200).json({
      message: "Task details fetched successfully",
      success: true,
      task: taskDetails,
    });

  } catch (error) {
    console.log("Get Task By ID Error:", error.message);

    return res.status(500).json({
      message: "Error while fetching task details",
      success: false,
    });
  }
};

export default GetTaskByIdController;
