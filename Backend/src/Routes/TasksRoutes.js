import express from "express";

import isVerify from "../Middleware/isVerify.js";

import CreateTaskController from "../Controller/Tasks/CreateTask.js";
import GetAllTasksController from "../Controller/Tasks/GetAllTasks.js";
import GetTeamTasksController from "../Controller/Tasks/GetTeamTasks.js";
import GetMyTasksController from "../Controller/Tasks/GetMyTasks.js";
import GetTaskByIdController from "../Controller/Tasks/GetTaskById.js";
import UpdateTaskController from "../Controller/Tasks/UpdateTasks.js";
import UpdateTaskProgressController from "../Controller/Tasks/UpdateTasksStatus.js";
import SubmitTaskController from "../Controller/Tasks/SubmitTask.js";
import ReviewTaskController from "../Controller/Tasks/ReviewTask.js";
import DeleteTaskController from "../Controller/Tasks/DeleteTask.js";
import GetTaskAssignees from "../Controller/Tasks/GetTaskAssignees.js";

const router = express.Router();

router.get("/assignees", isVerify, GetTaskAssignees);

// Create Task - Admin and Manager

router.post(
  "/create-task",
  isVerify,
  CreateTaskController
);

// Get All Tasks - Admin

router.get(
  "/get-all-tasks",
  isVerify,
  GetAllTasksController
);

// Get Team Tasks - Manager

router.get(
  "/get-team-tasks",
  isVerify,
  GetTeamTasksController
);

// Get My Tasks - Manager and Employee

router.get(
  "/get-my-tasks",
  isVerify,
  GetMyTasksController
);

// Get Task Details - All Roles

router.get(
  "/get-task/:id",
  isVerify,
  GetTaskByIdController
);

// Update Task - Admin and Manager

router.patch(
  "/update-task/:id",
  isVerify,
  UpdateTaskController
);

// Update Task Progress - Manager and Employee

router.patch(
  "/update-task-progress/:id",
  isVerify,
  UpdateTaskProgressController
);

// Submit Task - Manager and Employee

router.patch(
  "/submit-task/:id",
  isVerify,
  SubmitTaskController
);

// Review Task - Admin and Manager

router.patch(
  "/review-task/:id",
  isVerify,
  ReviewTaskController
);

// Delete Task - Admin and Manager

router.delete(
  "/delete-task/:id",
  isVerify,
  DeleteTaskController
);

export default router;
