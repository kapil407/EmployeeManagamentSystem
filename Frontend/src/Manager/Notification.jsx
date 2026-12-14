import axios from "axios";
import { useEffect, useState } from "react";
import { FaBell, FaCalendarAlt, FaTasks } from "react-icons/fa";
import { useSelector } from "react-redux";
import { Link, useOutletContext } from "react-router-dom";
import { API_END_POINT } from "../constant";
import TaskDialog from "../Tasks/TaskDialog";
import { formatTaskDate } from "../Tasks/taskApi";
import SideBar from "./SideBar";

const endpoint = `${API_END_POINT}/manager/notifications`;
const categories = {
  leave: {
    label: "Leave",
    icon: FaCalendarAlt,
    empty: "No leave requests yet.",
  },
  tasks: { label: "Tasks", icon: FaTasks, empty: "No task assignments yet." },
  announcement: {
    label: "Announcement",
    icon: FaBell,
    empty: "No announcements yet.",
  },
};
const leaveDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export default function NotificationComponent() {
  const user = useSelector((state) => state.user.user);
  const { counts, refreshUnread } = useOutletContext();
  const [type, setType] = useState("leave");
  const [result, setResult] = useState(null);
  const [revision, setRevision] = useState(0);
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [taskId, setTaskId] = useState(null);
  const current = result?.type === type ? result : null;
  const { icon: Icon, empty } = categories[type];

  useEffect(() => {
    const controller = new AbortController();
    let fetching = false;

    async function load() {
      if (fetching) return;
      fetching = true;
      try {
        const { data } = await axios.get(`${endpoint}/${type}`, {
          withCredentials: true,
          signal: controller.signal,
        });
        if (!controller.signal.aborted)
          setResult({ type, items: data.notifications });
      } catch {
        if (!controller.signal.aborted)
          setResult({ type, error: "Could not load notifications." });
      } finally {
        fetching = false;
      }
    }

    load();
    const timer = window.setInterval(load, 15000);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, [type, revision]);

  async function markRead(item) {
    if (busyId || item.isRead) return;
    setBusyId(item._id);
    setActionError("");
    try {
      await axios.patch(
        `${endpoint}/${type}/${item._id}/read`,
        {},
        { withCredentials: true },
      );
      setResult((previous) =>
        previous?.type === type && previous.items
          ? {
              ...previous,
              items: previous.items.map((entry) =>
                entry._id === item._id ? { ...entry, isRead: true } : entry,
              ),
            }
          : previous,
      );
      setRevision((value) => value + 1);
      refreshUnread();
    } catch {
      setActionError("Could not mark this notification as read.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div
      style={{  backgroundImage: `url('/employeeSide2.webp')`, }}
      className="flex h-screen w-screen overflow-hidden bg-slate-950 bg-cover bg-center text-white"
    >
      <SideBar />
      <main className="m-1 flex min-w-0 flex-1 flex-col rounded-xl border border-slate-700 px-3 py-2">
        <h1 className="text-4xl font-bold text-cyan-400">Notifications</h1>
        <div
          className="mt-4 flex flex-wrap gap-2"
          aria-label="Notification categories"
          role="group"
        >
          {Object.entries(categories).map(([key, { label }]) => (
            <button
              key={key}
              type="button"
              aria-pressed={type === key}
              onClick={() => {
                setType(key);
                setActionError("");
              }}
              className="task-glass flex items-center gap-2 px-3 py-2 font-semibold hover:bg-white/10 aria-pressed:border-cyan-400 aria-pressed:text-cyan-200 sm:px-5"
            >
              {label}
              {counts[key] > 0 && (
                <span className="rounded-full bg-rose-600 px-2 py-0.5 text-xs text-white">
                  {counts[key]}
                  <span className="sr-only"> unread</span>
                </span>
              )}
            </button>
          ))}
        </div>
        <section
          aria-label={categories[type].label}
          className="mt-2 min-h-0 flex-1 space-y-2 overflow-y-auto rounded-xl border border-white/15 bg-white/5 p-3 custom-scrollbar"
        >
          {!current && <p role="status">Loading notifications?</p>}
          {current?.error && (
            <div role="alert" className="flex items-center gap-3 text-rose-200">
              <p>{current.error}</p>
              <button
                type="button"
                onClick={() => setRevision((value) => value + 1)}
                className="underline"
              >
                Retry
              </button>
            </div>
          )}
          {actionError && (
            <p role="alert" className="text-rose-200">
              {actionError}
            </p>
          )}
          {current?.items?.length === 0 && (
            <p className="text-slate-300">{empty}</p>
          )}
          {current?.items?.map((item) => (
            <article
              key={item._id}
              className="task-glass flex items-start gap-3 p-3"
            >
              <Icon
                aria-hidden="true"
                className="shrink-0 rounded-lg bg-cyan-400/15 p-2 text-cyan-200"
                size={36}
              />
              <div className="min-w-0 flex-1">
                <h2 className="break-words font-bold">
                  {type === "leave"
                    ? `${item.name || "Employee"} requested ${item.leaveType.toLowerCase()} leave`
                    : item.title}
                  {!item.isRead && (
                    <span className="ml-2 rounded-full bg-cyan-400/15 px-2 py-0.5 text-xs text-cyan-200">
                      New
                    </span>
                  )}
                </h2>
                <p className="whitespace-pre-wrap break-words text-sm text-slate-200">
                  {type === "leave" &&
                    `${leaveDate.format(new Date(item.startDate))} ? ${leaveDate.format(new Date(item.endDate))} ? ${item.status}`}
                  {type === "tasks" &&
                    `Assigned by Admin ? ${item.status} ? Due ${formatTaskDate(item.dueDate)}`}
                  {type === "announcement" && item.message}
                </p>
                <time
                  dateTime={item.createdAt}
                  className="mt-1 block text-xs text-slate-300"
                >
                  {formatTaskDate(item.createdAt)}
                </time>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold text-cyan-200">
                  {type === "tasks" && (
                    <button
                      type="button"
                      onClick={() => {
                        setTaskId(item._id);
                        markRead(item);
                      }}
                      className="hover:underline"
                    >
                      View task
                    </button>
                  )}
                  {type === "leave" && (
                    <Link
                      to="/leave"
                      onClick={() => markRead(item)}
                      className="hover:underline"
                    >
                      Open team leave
                    </Link>
                  )}
                  {!item.isRead && (
                    <button
                      type="button"
                      disabled={Boolean(busyId)}
                      onClick={() => markRead(item)}
                      className="hover:underline disabled:opacity-50"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </section>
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
