import axios from "axios";
import { useEffect, useState } from "react";
import {
  FaBell,
  FaBullhorn,
  FaCalendarCheck,
  FaCheckDouble,
  FaClipboardList,
  FaWallet,
} from "react-icons/fa";
import { FiArrowLeft, FiX } from "react-icons/fi";
import { useSelector } from "react-redux";
import { Link, useOutletContext } from "react-router-dom";
import { API_END_POINT } from "../constant";
import TaskDialog from "../Tasks/TaskDialog";
import { formatTaskDate } from "../Tasks/taskApi";
import EmployeeSideBar from "./EmployeeSideBar";

const endpoint = `${API_END_POINT}/employee/notifications`;
const filters = ["All", "Unread", "Read"];
const notificationTypes = {
  leave: {
    label: "Leave",
    icon: FaCalendarCheck,
    className: "bg-emerald-400/15 text-emerald-200",
  },
  task: {
    label: "Task",
    icon: FaClipboardList,
    className: "bg-sky-400/15 text-sky-200",
  },
  attendance: {
    label: "Attendance",
    icon: FaCalendarCheck,
    className: "bg-amber-400/15 text-amber-200",
  },
  salary: {
    label: "Salary",
    icon: FaWallet,
    className: "bg-violet-400/15 text-violet-200",
  },
  announcement: {
    label: "Announcement",
    icon: FaBullhorn,
    className: "bg-cyan-400/15 text-cyan-200",
  },
  general: {
    label: "Update",
    icon: FaBell,
    className: "bg-white/10 text-slate-200",
  },
};

export default function EmployeeNotifications() {
  const user = useSelector((state) => state.user.user);
  const { setUnread } = useOutletContext() ?? {};
  const [result, setResult] = useState(null);
  const [filter, setFilter] = useState("All");
  const [revision, setRevision] = useState(0);
  const [pending, setPending] = useState(false);
  const [actionError, setActionError] = useState("");
  const [taskId, setTaskId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let fetching = false;

    async function load() {
      if (fetching) return;
      fetching = true;
      try {
        const { data } = await axios.get(endpoint, {
          withCredentials: true,
          signal: controller.signal,
        });
        if (!controller.signal.aborted)
          setResult({ items: data.notifications });
      } catch {
        if (!controller.signal.aborted) {
          setResult((previous) => ({
            ...previous,
            error: "Could not load notifications.",
          }));
        }
      } finally {
        fetching = false;
      }
    }

    load();
    const timer = window.setInterval(load, 15000);
    window.addEventListener("focus", load);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", load);
    };
  }, [revision]);

  const items = result?.items ?? [];
  const unread = items.filter((item) => !item.isRead).length;
  const inboxLoaded = Boolean(result?.items);
  useEffect(() => {
    if (inboxLoaded) setUnread?.(unread);
  }, [inboxLoaded, setUnread, unread]);
  const visible =
    filter === "All"
      ? items
      : items.filter((item) => item.isRead === (filter === "Read"));

  async function update(action, key) {
    if (pending) return;
    setPending(true);
    setActionError("");
    const resource = key ? `${endpoint}/${encodeURIComponent(key)}` : endpoint;
    const options = { withCredentials: true };
    try {
      if (action === "dismiss") await axios.delete(resource, options);
      else await axios.patch(`${resource}/read`, {}, options);

      setResult((previous) => {
        if (!previous?.items) return previous;
        const updated =
          action === "dismiss"
            ? previous.items.filter((item) => item.key !== key)
            : previous.items.map((item) =>
                !key || key === item.key ? { ...item, isRead: true } : item,
              );
        return { ...previous, items: updated };
      });
    } catch {
      setActionError(
        action === "dismiss"
          ? "Could not dismiss the notification."
          : "Could not mark notifications as read.",
      );
    } finally {
      setRevision((value) => value + 1);
      setPending(false);
    }
  }

  return (
    <div
      className="flex h-dvh bg-slate-950 bg-cover bg-center text-white"
      style={{
          backgroundImage: `url('/empProfile2.jpg')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="hidden shrink-0 lg:flex">
        <EmployeeSideBar />
      </div>
      <main className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col px-4 pt-6 sm:px-8">
          <div className="mb-4 flex shrink-0 items-center justify-between gap-2 lg:hidden">
            <Link to="/" aria-label="EmpManage dashboard">
              <img
                src="/ManagerLogo.png"
                alt=""
                className="h-10 w-24 rounded-lg object-cover"
              />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm text-cyan-200 hover:underline"
            >
              <FiArrowLeft aria-hidden="true" /> Dashboard
            </Link>
          </div>

          <header className="mb-5 flex shrink-0 flex-wrap items-end justify-between gap-3">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Notifications
            </h1>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/notification/announcements"
                className="task-glass inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold text-cyan-200 hover:bg-white/10"
              >
                <FaBullhorn aria-hidden="true" /> Announcements
              </Link>
              <button
                type="button"
                onClick={() => update("read")}
                disabled={pending || !unread}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-200 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-100 disabled:opacity-50"
              >
                <FaCheckDouble aria-hidden="true" /> Mark all as read
              </button>
            </div>
          </header>

          <dl className="mb-5 grid shrink-0 grid-cols-3 gap-2 sm:gap-3">
            {[
              ["Total", items.length, "text-white"],
              ["Unread", unread, "text-cyan-200"],
              ["Read", items.length - unread, "text-emerald-200"],
            ].map(([label, count, color]) => (
              <div
                key={label}
                className="admin-dashboard-card flex flex-col gap-1 p-3 sm:p-4"
              >
                <dt className="text-sm text-slate-200">{label}</dt>
                <dd className={`text-2xl font-semibold tabular-nums ${color}`}>
                  {result?.items ? count : "?"}
                </dd>
              </div>
            ))}
          </dl>

          <div
            role="group"
            aria-label="Filter notifications"
            className="mb-3 flex shrink-0 gap-2"
          >
            {filters.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={filter === name}
                onClick={() => setFilter(name)}
                className="task-glass px-4 py-2 text-sm font-semibold hover:bg-white/10 aria-pressed:border-cyan-300 aria-pressed:text-cyan-200"
              >
                {name}
              </button>
            ))}
          </div>

          <section
            aria-label="Notification list"
            tabIndex={0}
            className="custom-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-y-contain pb-6 [scrollbar-gutter:stable] focus-visible:outline-2 focus-visible:outline-cyan-300"
          >
            {!result && (
              <p
                role="status"
                className="admin-dashboard-card p-4 text-sm text-slate-200"
              >
                Loading notifications?
              </p>
            )}
            {result?.error && (
              <div
                role="alert"
                className="admin-dashboard-card mb-3 flex items-center justify-between gap-3 p-4 text-sm text-rose-200"
              >
                <p>{result.error}</p>
                <button
                  type="button"
                  onClick={() => setRevision((value) => value + 1)}
                  className="font-semibold underline"
                >
                  Retry
                </button>
              </div>
            )}
            {actionError && (
              <p role="alert" className="mb-3 text-sm text-rose-200">
                {actionError}
              </p>
            )}
            {result?.items && !visible.length && (
              <p className="admin-dashboard-card p-4 text-sm text-slate-200">
                {filter === "All"
                  ? "No notifications yet."
                  : `No ${filter.toLowerCase()} notifications.`}
              </p>
            )}

            <ul className="space-y-2.5">
              {visible.map((item) => {
                const {
                  label,
                  icon: Icon,
                  className,
                } = notificationTypes[item.type] ?? notificationTypes.general;
                return (
                  <li
                    key={item.key}
                    className="admin-dashboard-card flex items-start gap-3 p-4"
                  >
                    <span
                      className={`grid size-9 shrink-0 place-items-center rounded-lg ${className}`}
                    >
                      <Icon aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="break-words font-semibold">
                          {item.title}
                        </h2>
                        {!item.isRead && (
                          <span className="rounded-full bg-cyan-300/15 px-2 py-0.5 text-xs font-semibold text-cyan-200">
                            New
                          </span>
                        )}
                      </div>
                      <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-100">
                        {item.message}
                      </p>
                      <p className="mt-2 flex flex-wrap gap-x-2 text-xs text-slate-300">
                        <span>{label} ?</span>
                        <time dateTime={item.createdAt}>
                          {formatTaskDate(item.createdAt)}
                        </time>
                      </p>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold text-cyan-200">
                        {item.type === "task" && item.referenceId && (
                          <button
                            type="button"
                            className="hover:underline"
                            onClick={() => {
                              setTaskId(item.referenceId);
                              if (!item.isRead) update("read", item.key);
                            }}
                          >
                            Open task
                          </button>
                        )}
                        {item.type === "leave" && (
                          <Link to="/apply-leave" className="hover:underline">
                            View leave history
                          </Link>
                        )}
                        {item.type === "attendance" && (
                          <Link to="/my-attendence" className="hover:underline">
                            View attendance
                          </Link>
                        )}
                        {!item.isRead && (
                          <button
                            type="button"
                            disabled={pending}
                            onClick={() => update("read", item.key)}
                            className="hover:underline disabled:opacity-50"
                          >
                            Mark as read
                          </button>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={pending}
                      aria-label={`Dismiss ${item.title}`}
                      title="Dismiss notification"
                      onClick={() => update("dismiss", item.key)}
                      className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white disabled:opacity-50"
                    >
                      <FiX size={18} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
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
