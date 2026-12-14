import axios from "axios";
import { useEffect, useState } from "react";
import {
  FiActivity,
  FiArrowRight,
  FiArrowUpRight,
  FiBriefcase,
  FiCalendar,
  FiGrid,
  FiUserCheck,
  FiUsers,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { API_END_POINT } from "../constant";
import NavBarHandler from "../Home/PrivateNavbar";
import useFetchAllDepartment from "../Hooks/useFetchAllDepartment";
import useFetchAllEmployee from "../Hooks/useFetchEmployee";
import { useFetchAllManager } from "../Hooks/useFetchManagers";

const attendancePath = "/admin-notification/attendance";
const leavePath = "/admin-notification/leave";
const timeZone = "Asia/Kolkata";
const dayKey = new Intl.DateTimeFormat("en-IN", { timeZone });
const dateLabel = new Intl.DateTimeFormat("en-IN", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone,
});
const shortDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  timeZone,
});
const hourLabel = new Intl.DateTimeFormat("en-GB", {
  hour: "numeric",
  hourCycle: "h23",
  timeZone,
});

const iconStyle =
  "grid size-10 shrink-0 place-items-center rounded-xl border border-current/20";
const linkStyle =
  "inline-flex items-center gap-1.5 rounded-md text-xs font-semibold text-cyan-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300";

const attendanceStatuses = [
  {
    label: "Present",
    values: ["Present", "In-Progress"],
    color: "bg-emerald-400",
  },
  { label: "Absent", values: ["Absent"], color: "bg-rose-400" },
  { label: "Half day", values: ["Half-Day"], color: "bg-amber-400" },
  { label: "On leave", values: ["On Leave"], color: "bg-sky-400" },
];

function Panel({ title, icon: Icon, to, action, children, className = "" }) {
  return (
    <section className={`admin-dashboard-card min-w-0 p-4 sm:p-5 ${className}`}>
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-semibold text-white">
          <Icon className="shrink-0 text-cyan-300" aria-hidden="true" /> {title}
        </h2>
        {to && (
          <Link to={to} className={linkStyle}>
            {action} <FiArrowRight aria-hidden="true" />
          </Link>
        )}
      </header>
      {children}
    </section>
  );
}

function MetricRow({ label, value, total, color }) {
  return (
    <li>
      <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
        <span className="truncate text-slate-200" title={label}>
          {label}
        </span>
        <span className="font-semibold tabular-nums text-white">{value}</span>
      </div>
      <div
        className="h-1.5 overflow-hidden rounded-full bg-white/10"
        aria-hidden="true"
      >
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: total ? `${(value / total) * 100}%` : "0%" }}
        />
      </div>
    </li>
  );
}

function ListMessage({ result, empty }) {
  return (
    <p
      role="status"
      className="rounded-xl border border-dashed border-white/15 px-3 py-4 text-sm text-slate-300"
    >
      {!result ? "Loading…" : result.error || empty}
    </p>
  );
}

export default function AdminDashboard() {
  const user = useSelector((state) => state.user.user);
  const departments = useFetchAllDepartment() ?? [];
  const managers = useFetchAllManager();
  const employees = useFetchAllEmployee() ?? [];
  const [attendance, setAttendance] = useState(null);
  const [leave, setLeave] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const options = { withCredentials: true, signal: controller.signal };

    axios
      .get(`${API_END_POINT}/get-Allemployee-attendence`, options)
      .then(({ data }) => {
        if (!controller.signal.aborted)
          setAttendance({ rows: data.managersAttendence ?? [] });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setAttendance({ error: "Attendance could not be loaded." });
      });

    axios
      .get(`${API_END_POINT}/get-emp-leave`, options)
      .then(({ data }) => {
        if (!controller.signal.aborted)
          setLeave({ rows: data.leaveRequests ?? [] });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setLeave({ error: "Leave requests could not be loaded." });
      });

    return () => controller.abort();
  }, []);

  const now = new Date();
  const hour = Number(hourLabel.format(now));
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const today = dayKey.format(now);
  const employeeIds = new Set(employees.map((employee) => employee._id));
  const todayByEmployee = new Map();
  for (const record of attendance?.rows ?? []) {
    const employeeId = record.employee?._id;
    if (
      employeeIds.has(employeeId) &&
      record.date &&
      dayKey.format(new Date(record.date)) === today
    ) {
      const latest = todayByEmployee.get(employeeId);
      if (!latest || new Date(record.date) > new Date(latest.date))
        todayByEmployee.set(employeeId, record);
    }
  }
  const todaysAttendance = Array.from(todayByEmployee.values());
  const inactive = employees.filter(
    (employee) => employee.status === "INACTIVE",
  ).length;
  const recentLeave = [...(leave?.rows ?? [])]
    .sort(
      (first, second) => new Date(second.createdAt) - new Date(first.createdAt),
    )
    .slice(0, 4);
  const recentActivity = [...employees, ...(managers ?? [])]
    .filter((person) => person.createdAt)
    .sort(
      (first, second) => new Date(second.createdAt) - new Date(first.createdAt),
    )
    .slice(0, 3);

  const departmentCounts = new Map();
  for (const employee of employees) {
    const key =
      employee.department?._id ??
      employee.department ??
      employee.departmentName;
    departmentCounts.set(key, (departmentCounts.get(key) ?? 0) + 1);
  }
  const topDepartments = departments
    .map((department) => ({
      ...department,
      count:
        (departmentCounts.get(department._id) ?? 0) +
        (departmentCounts.get(department.departmentName) ?? 0),
    }))
    .sort((first, second) => second.count - first.count)
    .slice(0, 5);

  const metrics = [
    {
      label: "Employees",
      value: employees.length,
      to: "/all-employee",
      icon: FiUsers,
      color: "bg-cyan-400/10 text-cyan-200",
    },
    {
      label: "Managers",
      value: managers?.length,
      to: "/all-manager",
      icon: FiBriefcase,
      color: "bg-indigo-400/10 text-indigo-200",
    },
    {
      label: "Departments",
      value: departments.length,
      to: "/all-department",
      icon: FiGrid,
      color: "bg-teal-400/10 text-teal-200",
    },
    {
      label: "Pending leave",
      value: leave?.rows?.length,
      to: leavePath,
      icon: FiCalendar,
      color: "bg-amber-400/10 text-amber-200",
    },
  ];

  return (
    <div
      className="flex h-dvh flex-col bg-slate-950 bg-cover bg-center text-white"
      style={{
        backgroundImage:
          " url('/dashboard9.avif')",
      }}
    >
      <NavBarHandler />
      <main
        className="custom-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-y-contain"
        tabIndex={0}
        aria-label="Admin dashboard"
      >
        <div className="mx-auto max-w-[1440px] px-4 pb-9 pt-7 sm:px-7 lg:px-10 lg:pt-9">
          <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm font-medium text-sky-200">
                <FiCalendar aria-hidden="true" /> {dateLabel.format(now)}
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {greeting},{" "}
                <span className="text-cyan-200">{user?.name || "Admin"}</span>
              </h1>
            </div>
            <Link
              to="/report"
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-200/30 bg-cyan-200/10 px-4 py-2.5 text-sm font-semibold text-cyan-100 transition-colors hover:bg-cyan-200/20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
            >
              View reports <FiArrowUpRight aria-hidden="true" />
            </Link>
          </header>

          <section
            aria-label="Dashboard totals"
            className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4"
          >
            {metrics.map(({ label, value, icon: Icon, color, to }) => (
              <Link
                key={label}
                to={to}
                className="admin-dashboard-card group min-w-0 p-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 sm:p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-1.5">
                  <span className={`${iconStyle} ${color}`}>
                    <Icon size={19} aria-hidden="true" />
                  </span>
                  <FiArrowUpRight
                    className="shrink-0 text-slate-400 group-hover:text-cyan-200"
                    aria-hidden="true"
                  />
                </div>
                <p className="text-3xl font-semibold leading-none tabular-nums tracking-tight sm:text-4xl">
                  {value ?? "—"}
                </p>
                <p className="mt-2 text-sm font-medium text-slate-300">
                  {label}
                </p>
              </Link>
            ))}
          </section>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.15fr)]">
            <Panel
              title="Today's Attendance"
              icon={FiActivity}
              to={attendancePath}
              action="View attendance"
            >
              {todaysAttendance.length ? (
                <ul className="space-y-3.5">
                  {attendanceStatuses.map(({ label, values, color }) => (
                    <MetricRow
                      key={label}
                      label={label}
                      color={color}
                      total={todaysAttendance.length}
                      value={
                        todaysAttendance.filter((record) =>
                          values.includes(record.status),
                        ).length
                      }
                    />
                  ))}
                </ul>
              ) : (
                <ListMessage
                  result={attendance}
                  empty="No attendance recorded today."
                />
              )}
            </Panel>

            <Panel
              title="Departments"
              icon={FiGrid}
              to="/all-department"
              action="View all"
            >
              {topDepartments.length ? (
                <ul className="space-y-3.5">
                  {topDepartments.map((department) => (
                    <MetricRow
                      key={department._id}
                      label={department.departmentName}
                      value={department.count}
                      total={employees.length}
                      color="bg-cyan-400"
                    />
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-300">No departments yet.</p>
              )}
            </Panel>

            <Panel
              title="Recent Pending Leave"
              icon={FiCalendar}
              to={leavePath}
              action="View all"
              className="lg:row-span-2"
            >
              {recentLeave.length ? (
                <ul className="divide-y divide-white/10">
                  {recentLeave.map((request) => (
                    <li
                      key={request._id}
                      className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold">
                          {request.name || "Employee"}
                        </p>
                        <p className="mt-1 text-xs text-slate-300">
                          {request.leaveType}
                          {request.startDate &&
                            ` · ${shortDate.format(new Date(request.startDate))}`}
                        </p>
                      </div>
                      <span className="rounded-full border border-amber-200/20 bg-amber-300/10 px-2 py-1 text-xs font-medium text-amber-200">
                        {request.status}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <ListMessage
                  result={leave}
                  empty="No pending leave requests."
                />
              )}
            </Panel>

            <Panel
              title="Employee Status"
              icon={FiUserCheck}
              to="/all-employee"
              action="View employees"
              className="lg:col-span-2"
            >
              <ul className="grid gap-4 sm:grid-cols-2">
                <MetricRow
                  label="Active"
                  value={employees.length - inactive}
                  total={employees.length}
                  color="bg-emerald-400"
                />
                <MetricRow
                  label="Inactive"
                  value={inactive}
                  total={employees.length}
                  color="bg-slate-400"
                />
              </ul>
            </Panel>
          </div>

          <Panel title="Recent Activity" icon={FiActivity} className="mt-4">
            {recentActivity.length ? (
              <ul className="grid gap-2 sm:grid-cols-3">
                {recentActivity.map((person) => (
                  <li
                    key={person._id}
                    className="flex min-w-0 items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5"
                  >
                    <span
                      className="size-2 shrink-0 rounded-full bg-cyan-300"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {[person.name, person.lastName]
                          .filter(Boolean)
                          .join(" ")}
                      </p>
                      <p className="text-xs text-slate-300">
                        {person.role === "MANAGER"
                          ? "Manager added"
                          : "Employee added"}
                      </p>
                    </div>
                    <time
                      dateTime={person.createdAt}
                      className="shrink-0 text-xs text-slate-300"
                    >
                      {shortDate.format(new Date(person.createdAt))}
                    </time>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-300">No recent activity yet.</p>
            )}
          </Panel>
        </div>
      </main>
    </div>
  );
}
