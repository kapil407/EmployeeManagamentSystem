import React from "react";
import { TaskList } from "../../Tasks/TasksScreen";

export default function EmployeeTasks({ employeeId }) {
  return employeeId ? <TaskList assignedTo={employeeId} /> : null;
}
