import mongoose from "mongoose";
import Attendance from "../../Models/Attendance.js";
import Department from "../../Models/Department.js";
import Leave from "../../Models/Leave.js";
import Task from "../../Models/Tasks.js";
import User from "../../Models/User.js";
import { taskAssigneeScope } from "../../Utils/taskOrganization.js";

const dayMs = 86_400_000;
const indiaOffset = 19_800_000;
const unassigned = "unassigned";

function indiaDay(date) {
  return new Date(date.getTime() + indiaOffset).toISOString().slice(0, 10);
}

function parseDay(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00+05:30`);
  return Number.isFinite(date.getTime()) && indiaDay(date) === value ? date : null;
}

function emptyAttendance() {
  return { Present: 0, Absent: 0, "Half-Day": 0, "On Leave": 0 };
}

function emptySummary() {
  return {
    attendance: emptyAttendance(),
    tasks: { Pending: 0, "In Progress": 0, "Under Review": 0, "Revision Required": 0, Completed: 0, Overdue: 0 },
    leave: { Pending: 0, Approved: 0, Rejected: 0, Cancelled: 0 },
    overdue: 0,
  };
}

function attendanceRate({ Present, Absent, "Half-Day": halfDay }) {
  const recorded = Present + Absent + halfDay;
  return recorded ? Math.round((Present + halfDay / 2) / recorded * 1000) / 10 : null;
}

export default async function getReport(req, res) {
  const { from, to, department: requestedDepartment } = req.query;
  const start = parseDay(from);
  const end = parseDay(to);
  if (!start || !end || start > end) {
    return res.status(400).json({ message: "Choose a valid date range." });
  }
  if (requestedDepartment !== undefined && requestedDepartment !== unassigned &&
      (typeof requestedDepartment !== "string" || !mongoose.isObjectIdOrHexString(requestedDepartment))) {
    return res.status(400).json({ message: "Choose a valid department." });
  }
  const department = requestedDepartment?.toLowerCase();

  const admin = req.user._id;
  const dateRange = { $gte: start, $lt: new Date(end.getTime() + dayMs) };
  const scope = await taskAssigneeScope(req.user, admin);
  const [people, tasks] = await Promise.all([
    User.find(scope).select("name lastName role department").lean(),
    Task.find({ admin, dueDate: dateRange }).select("title status dueDate department assignedTo").lean(),
  ]);

  const peopleById = new Map(people.map((person) => [String(person._id), person]));
  const employees = people.filter((person) => person.role === "EMPLOYEE");
  const departmentIds = [...new Set([...people, ...tasks].map(({ department }) => department && String(department)).filter(Boolean))];
  const [departments, attendance, leave] = await Promise.all([
    Department.find({ _id: { $in: departmentIds } }).select("departmentName").sort({ departmentName: 1 }).lean(),
    Attendance.find({ employee: { $in: employees.map(({ _id }) => _id) }, date: dateRange })
      .select("employee date status").sort({ date: -1, _id: -1 }).lean(),
    Leave.find({ employee: { $in: people.map(({ _id }) => _id) }, admin: { $in: [admin, null] }, createdAt: dateRange })
      .select("employee status").lean(),
  ]);

  const departmentNames = new Map(departments.map((row) => [String(row._id), row.departmentName]));
  const groupId = (id) => id && departmentNames.has(String(id)) ? String(id) : unassigned;
  const newDepartmentRow = () => ({ employees: 0, attendance: emptyAttendance(), overdue: 0 });
  const groups = new Map(Array.from(departmentNames.keys(), (id) => [id, newDepartmentRow()]));
  const summary = emptySummary();
  const trend = new Map();
  const overdueTasks = [];
  const now = new Date();
  const periodDays = Math.round((end - start) / dayMs) + 1;
  const interval = periodDays <= 31 ? "day" : periodDays <= 182 ? "week" : "month";

  function groupFor(id) {
    if (!groups.has(id)) groups.set(id, newDepartmentRow());
    return groups.get(id);
  }

  for (const employee of employees) {
    const id = groupId(employee.department);
    groupFor(id).employees += 1;
  }

  const countedAttendance = new Set();
  for (const record of attendance) {
    const day = indiaDay(record.date);
    const key = `${record.employee}:${day}`;
    if (countedAttendance.has(key)) continue;
    countedAttendance.add(key);
    const status = record.status === "In-Progress" ? "Present" : record.status;
    if (!Object.hasOwn(summary.attendance, status)) continue;
    const id = groupId(peopleById.get(String(record.employee))?.department);
    groupFor(id).attendance[status] += 1;
    if (department && department !== id) continue;
    summary.attendance[status] += 1;

    let bucket = day;
    if (interval === "week") {
      const week = Math.floor((parseDay(day) - start) / (7 * dayMs));
      bucket = indiaDay(new Date(start.getTime() + week * 7 * dayMs));
    } else if (interval === "month") {
      bucket = `${day.slice(0, 7)}-01`;
    }
    if (!trend.has(bucket)) trend.set(bucket, emptyAttendance());
    trend.get(bucket)[status] += 1;
  }

  for (const task of tasks) {
    const assignee = peopleById.get(String(task.assignedTo));
    const id = groupId(task.department ?? assignee?.department);
    const group = groupFor(id);
    const overdue = task.status !== "Completed" && task.dueDate < now;
    if (overdue) group.overdue += 1;
    if (department && department !== id) continue;
    if (Object.hasOwn(summary.tasks, task.status)) summary.tasks[task.status] += 1;
    if (!overdue) continue;
    summary.overdue += 1;
    overdueTasks.push({
      _id: task._id, title: task.title, status: task.status, dueDate: task.dueDate,
      assignee: [assignee?.name, assignee?.lastName].filter(Boolean).join(" "),
    });
  }

  for (const request of leave) {
    if (!Object.hasOwn(summary.leave, request.status)) continue;
    const id = groupId(peopleById.get(String(request.employee))?.department);
    groupFor(id);
    if (!department || department === id) summary.leave[request.status] += 1;
  }

  const departmentRows = Array.from(groups, ([id, data]) => ({
    id,
    name: departmentNames.get(id) ?? "No department",
    employees: data.employees,
    attendanceRate: attendanceRate(data.attendance),
    overdue: data.overdue,
  }));

  return res.json({
    summary: { ...summary, attendanceRate: attendanceRate(summary.attendance) },
    departments: departmentRows.map(({ id, name }) => ({ id, name })),
    departmentRows: departmentRows.filter(({ id }) => !department || department === id),
    attendanceTrend: Array.from(trend, ([date, counts]) => ({ date, counts })).sort((first, second) => first.date.localeCompare(second.date)),
    interval,
    overdueTasks: overdueTasks.sort((first, second) => first.dueDate - second.dueDate).slice(0, 5),
  });
}
