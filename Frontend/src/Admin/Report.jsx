import { useEffect, useState } from "react";
import axios from "axios";
import {
  FiActivity,
  FiAlertCircle,
  FiArrowUpRight,
  FiCalendar,
  FiCheckCircle,
} from "react-icons/fi";
import NavBarHandler from "../Home/PrivateNavbar";
import { API_END_POINT } from "../constant";
import TaskDialog from "../Tasks/TaskDialog";
import { useSelector } from "react-redux";

const dayMs = 86_400_000;
const indiaOffset = 19_800_000;
const timeZone = "Asia/Kolkata";
const dateLabel = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  timeZone,
});
const monthLabel = new Intl.DateTimeFormat("en-IN", {
  month: "short",
  year: "2-digit",
  timeZone,
});
const inputStyle =
  "rounded-lg border border-sky-100/25 bg-slate-950/50 px-3 py-2 text-white scheme-dark focus-visible:outline-2 focus-visible:outline-cyan-300";
const primaryStyle =
  "rounded-lg bg-cyan-200 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300";

const colors = {
  Present: "bg-emerald-400",
  Absent: "bg-rose-400",
  "Half-Day": "bg-amber-400",
  "On Leave": "bg-sky-400",
  Pending: "bg-amber-400",
  "In Progress": "bg-sky-400",
  "Under Review": "bg-violet-400",
  "Revision Required": "bg-orange-400",
  Completed: "bg-emerald-400",
  Overdue: "bg-rose-400",
  Approved: "bg-emerald-400",
  Rejected: "bg-rose-400",
  Cancelled: "bg-slate-400",
};

function defaultFilters() {
  const today = Date.now() + indiaOffset;
  return {
    from: new Date(today - 29 * dayMs).toISOString().slice(0, 10),
    to: new Date(today).toISOString().slice(0, 10),
    department: "",
  };
}

function totalCounts(counts) {
  return Object.values(counts).reduce((sum, count) => sum + count, 0);
}

function formatRate(value) {
  return value === null ? "?" : `${value}%`;
}

function Panel({ title, description, children, className = "" }) {
  return (
    <section className={`admin-dashboard-card min-w-0 p-4 sm:p-5 ${className}`}>
      <h2 className="text-lg font-semibold">{title}</h2>
      {description && (
        <p className="mt-1 text-sm text-slate-300">{description}</p>
      )}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function StatusBreakdown({ counts }) {
  const total = totalCounts(counts);
  return (
    <>
      <div
        aria-hidden="true"
        className="flex h-2.5 overflow-hidden rounded-full bg-white/10"
      >
        {total > 0 &&
          Object.entries(counts).map(([status, count]) => (
            <div
              key={status}
              className={colors[status]}
              style={{ width: `${(count / total) * 100}%` }}
            />
          ))}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
        {Object.entries(counts).map(([status, count]) => (
          <li
            key={status}
            className="flex min-w-0 items-start justify-between gap-2 text-sm"
          >
            <span className="flex items-baseline gap-2 text-slate-200">
              <span
                aria-hidden="true"
                className={`inline-block size-2 shrink-0 rounded-full ${colors[status]}`}
              />
              {status}
            </span>
            <span className="tabular-nums font-semibold">{count}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

function AttendanceTrend({ buckets, interval }) {
  if (!buckets.length)
    return (
      <p className="text-sm text-slate-300">
        No attendance records for these filters.
      </p>
    );
  const max = buckets.reduce(
    (largest, { counts }) => Math.max(largest, totalCounts(counts)),
    0,
  );
  const formatter = interval === "month" ? monthLabel : dateLabel;
  const stride = Math.max(1, Math.ceil(buckets.length / 6));
  return (
    <div className="mb-5">
      <p className="mb-2 text-xs text-slate-300">
        {interval === "week"
          ? "Weekly"
          : interval === "month"
            ? "Monthly"
            : "Daily"}{" "}
        recorded employee-days
      </p>
      <div className="flex gap-2">
        <div
          aria-hidden="true"
          className="flex h-27 flex-col justify-between text-xs tabular-nums text-slate-300"
        >
          <span>{max}</span>
          <span>0</span>
        </div>
        <div className="custom-scrollbar min-w-0 flex-1 overflow-x-auto">
          <div className="flex min-w-full items-start gap-1.5">
            {buckets.map(({ date, counts }, index) => {
              const label = formatter.format(
                new Date(`${date}T00:00:00+05:30`),
              );
              const summary = `${label}: ${Object.entries(counts)
                .map(([status, count]) => `${status} ${count}`)
                .join(", ")}`;
              return (
                <div key={date} className="min-w-5 flex-1 text-center">
                  <div
                    role="img"
                    aria-label={summary}
                    title={summary}
                    className="flex h-27 items-end border-b border-white/20 bg-white/5"
                  >
                    <div
                      className="flex w-full flex-col-reverse overflow-hidden rounded-t-sm"
                      style={{
                        height: `${(totalCounts(counts) / max) * 100}%`,
                      }}
                    >
                      {Object.entries(counts).map(([status, count]) => (
                        <span
                          key={status}
                          className={colors[status]}
                          style={{ flexGrow: count, flexBasis: 0 }}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-1 h-5 whitespace-nowrap text-[10px] text-slate-300">
                    {index % stride === 0 ? label : ""}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Report() {
  const user = useSelector((state) => state.user.user);
  const [filters, setFilters] = useState(defaultFilters);
  const [result, setResult] = useState(null);
  const [revision, setRevision] = useState(0);
  const [taskId, setTaskId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    axios
      .get(`${API_END_POINT}/api/admin/report`, {
        withCredentials: true,
        signal: controller.signal,
        params: {
          from: filters.from,
          to: filters.to,
          department: filters.department || undefined,
        },
      })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setResult((previous) => {
            const retained = previous?.departments.find(
              ({ id }) => id === filters.department,
            );
            const departments =
              retained && !data.departments.some(({ id }) => id === retained.id)
                ? [...data.departments, retained]
                : data.departments;
            return { filters, revision, data, departments };
          });
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult((previous) => ({
            filters,
            revision,
            departments: previous?.departments ?? [],
            error:
              error.response?.data?.message || "Could not load the report.",
          }));
        }
      });
    return () => controller.abort();
  }, [filters, revision]);

  const current =
    result?.filters === filters && result?.revision === revision
      ? result
      : null;
  const report = current?.data;
  const departmentOptions = result?.departments ?? [];
  const stats = report
    ? [
        {
          label: "Attendance rate",
          value: formatRate(report.summary.attendanceRate),
          icon: FiActivity,
          color: "text-cyan-200 bg-cyan-300/10",
        },
        {
          label: "Pending leave",
          value: report.summary.leave.Pending,
          icon: FiCalendar,
          color: "text-amber-200 bg-amber-300/10",
        },
        {
          label: "Completed tasks",
          value: report.summary.tasks.Completed,
          icon: FiCheckCircle,
          color: "text-emerald-200 bg-emerald-300/10",
        },
        {
          label: "Overdue tasks",
          value: report.summary.overdue,
          icon: FiAlertCircle,
          color: "text-rose-200 bg-rose-300/10",
        },
      ]
    : [];

  function applyFilters(event) {
    event.preventDefault();
    setFilters(Object.fromEntries(new FormData(event.currentTarget)));
  }

  return (
    <div
      className="flex h-dvh flex-col bg-slate-950 bg-cover bg-center text-white"
      style={{
        backgroundImage:
          "linear-gradient(145deg, rgb(3 8 23 / 85%), rgb(5 16 36 / 38%) 62%, rgb(2 9 22 / 75%)), url('/dashboard2.avif')",
      }}
    >
      <NavBarHandler  />
      <main className="custom-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-y-contain">
        <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 lg:px-10">
          <header className="mb-5">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Reports
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Attendance, tasks and leave across your organization.
            </p>
          </header>

          <form
            onSubmit={applyFilters}
            className="admin-dashboard-card mb-5 grid items-end gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.4fr_auto]"
          >
            <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
              From
              <input
                className={inputStyle}
                name="from"
                type="date"
                defaultValue={filters.from}
                required
              />
            </label>
            <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
              To
              <input
                className={inputStyle}
                name="to"
                type="date"
                defaultValue={filters.to}
                required
              />
            </label>
            <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
              Department
              <select
                className={inputStyle}
                name="department"
                defaultValue={filters.department}
              >
                <option value="">All departments</option>
                {departmentOptions.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className={primaryStyle}>
              Apply filters
            </button>
          </form>

          {!current && (
            <p
              role="status"
              className="admin-dashboard-card p-4 text-slate-200"
            >
              Loading reports?
            </p>
          )}
          {current?.error && (
            <div
              role="alert"
              className="admin-dashboard-card flex flex-wrap items-center justify-between gap-3 p-4"
            >
              <p className="text-rose-200">{current.error}</p>
              <button
                type="button"
                className={primaryStyle}
                onClick={() => setRevision((value) => value + 1)}
              >
                Retry
              </button>
            </div>
          )}

          {report && (
            <>
              <section
                aria-label="Report summary"
                className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4"
              >
                {stats.map(({ label, value, icon: Icon, color }) => (
                  <article
                    key={label}
                    className="admin-dashboard-card min-w-0 p-4"
                  >
                    <span
                      className={`mb-3 grid size-9 place-items-center rounded-lg ${color}`}
                    >
                      <Icon aria-hidden="true" />
                    </span>
                    <p className="text-3xl font-semibold tabular-nums">
                      {value}
                    </p>
                    <h2 className="mt-1 text-sm text-slate-200">{label}</h2>
                  </article>
                ))}
              </section>

              <div className="grid items-start gap-4 xl:grid-cols-3">
                <Panel
                  title="Attendance"
                  description="Attendance rate excludes leave and counts a half day as 0.5."
                  className="xl:col-span-2"
                >
                  <AttendanceTrend
                    buckets={report.attendanceTrend}
                    interval={report.interval}
                  />
                  <StatusBreakdown counts={report.summary.attendance} />
                </Panel>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
                  <Panel
                    title="Task Status"
                    description="Current status of tasks due in this period."
                  >
                    <StatusBreakdown counts={report.summary.tasks} />
                  </Panel>
                  <Panel
                    title="Leave Requests"
                    description="Requests submitted in this period."
                  >
                    <StatusBreakdown counts={report.summary.leave} />
                  </Panel>
                </div>

                <Panel
                  title="Department Comparison"
                  description="Current employee headcount and results for the selected dates."
                  className="xl:col-span-2"
                >
                  {report.departmentRows.length ? (
                    <div className="custom-scrollbar overflow-x-auto">
                      <table className="w-full min-w-[360px] text-left text-sm">
                        <thead className="border-b border-white/15 text-xs text-slate-300">
                          <tr>
                            <th scope="col" className="pb-2 pr-3 font-medium">
                              Department
                            </th>
                            <th
                              scope="col"
                              className="px-2 pb-2 text-right font-medium"
                            >
                              Employees
                            </th>
                            <th
                              scope="col"
                              className="px-2 pb-2 text-right font-medium"
                            >
                              Attendance
                            </th>
                            <th
                              scope="col"
                              className="pb-2 pl-2 text-right font-medium"
                            >
                              Overdue
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 tabular-nums">
                          {report.departmentRows.map((row) => (
                            <tr key={row.id}>
                              <th
                                scope="row"
                                className="py-2.5 pr-3 font-medium"
                              >
                                {row.name}
                              </th>
                              <td className="px-2 py-2.5 text-right">
                                {row.employees}
                              </td>
                              <td className="px-2 py-2.5 text-right">
                                {formatRate(row.attendanceRate)}
                              </td>
                              <td
                                className={`py-2.5 pl-2 text-right ${row.overdue ? "text-rose-200" : ""}`}
                              >
                                {row.overdue}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-300">
                      No department data for these filters.
                    </p>
                  )}
                </Panel>

                <Panel
                  title="Overdue Tasks"
                  description={
                    report.summary.overdue > 5
                      ? "Showing the 5 oldest overdue tasks."
                      : undefined
                  }
                >
                  {report.overdueTasks.length ? (
                    <ul className="divide-y divide-white/10">
                      {report.overdueTasks.map((task) => (
                        <li
                          key={task._id}
                          className="py-2.5 first:pt-0 last:pb-0"
                        >
                          <button
                            type="button"
                            onClick={() => setTaskId(task._id)}
                            className="group flex w-full items-start justify-between gap-2 rounded text-left focus-visible:outline-2 focus-visible:outline-cyan-300"
                          >
                            <span className="min-w-0">
                              <span className="block break-words text-sm font-semibold group-hover:text-cyan-100">
                                {task.title}
                              </span>
                              <span className="mt-1 block text-xs text-slate-300">
                                {task.assignee || "Assignee unavailable"} ? Due{" "}
                                {dateLabel.format(new Date(task.dueDate))}
                              </span>
                            </span>
                            <FiArrowUpRight
                              aria-hidden="true"
                              className="mt-0.5 shrink-0 text-cyan-200"
                            />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-300">
                      No overdue tasks in this period.
                    </p>
                  )}
                </Panel>
              </div>
            </>
          )}
        </div>
      </main>
      {taskId && (
        <TaskDialog
          taskId={taskId}
          user={user}
          onClose={() => setTaskId(null)}
          onSaved={() => {
            setTaskId(null);
            setRevision((value) => value + 1);
          }}
        />
      )}
    </div>
  );
}
