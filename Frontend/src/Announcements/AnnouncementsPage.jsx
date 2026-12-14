import axios from "axios";
import { useEffect, useState } from "react";
import { FiArrowLeft, FiBell, FiPlus, FiSend } from "react-icons/fi";
import { useSelector } from "react-redux";
import { Link, useOutletContext } from "react-router-dom";
import { API_END_POINT } from "../constant";
import EmployeeSideBar from "../Employee/EmployeeSideBar";
import NavBarHandler from "../Home/PrivateNavbar";
import ManagerSideBar from "../Manager/SideBar";
import { formatTaskDate } from "../Tasks/taskApi";

const endpoint = `${API_END_POINT}/api/announcements`;
const primary = "inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-200 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 disabled:opacity-50";
const field = "w-full rounded-lg border border-white/20 bg-slate-950/50 px-3 py-2 text-white focus-visible:outline-2 focus-visible:outline-cyan-300";

export default function AnnouncementsPage() {
  const user = useSelector((state) => state.user.user);
  const { refreshUnread } = useOutletContext() ?? {};
  const admin = user.role === "ADMIN";
  const manager = user.role === "MANAGER";
  const canPublish = admin || manager;

  const [view, setView] = useState(admin ? "published" : "received");
  const [composeOpen, setComposeOpen] = useState(false);
  const [result, setResult] = useState(null);
  const [revision, setRevision] = useState(0);
  const [publishing, setPublishing] = useState(false);
  const [readingId, setReadingId] = useState(null);
  const [formError, setFormError] = useState("");
  const [readError, setReadError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let fetching = false;

    async function load() {
      if (fetching) return;
      fetching = true;
      try {
        const { data } = await axios.get(endpoint, { withCredentials: true, signal: controller.signal });
        if (!controller.signal.aborted) setResult(data);
      } catch {
        if (!controller.signal.aborted) {
          setResult((previous) => ({ ...previous, error: "Could not load announcements." }));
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

  const items = result?.[view] ?? [];

  async function publish(event) {
    event.preventDefault();
    if (publishing) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setPublishing(true);
    setFormError("");
    setNotice("");
    try {
      const response = await axios.post(endpoint, data, { withCredentials: true });
      const count = response.data.recipientCount;
      setNotice(`Announcement published to ${count} ${count === 1 ? "recipient" : "recipients"}.`);
      setComposeOpen(false);
      setView("published");
      setRevision((value) => value + 1);
    } catch (error) {
      setFormError(error.response?.data?.message || "Could not publish the announcement.");
    } finally {
      setPublishing(false);
    }
  }

  async function markRead(id) {
    if (readingId) return;
    setReadingId(id);
    setReadError("");
    try {
      await axios.patch(`${endpoint}/${id}/read`, {}, { withCredentials: true });
      setResult((previous) => previous?.received ? {
        ...previous,
        received: previous.received.map((item) => item._id === id ? { ...item, isRead: true } : item),
      } : previous);
      setRevision((value) => value + 1);
      refreshUnread?.();
    } catch {
      setReadError("Could not mark the announcement as read.");
    } finally {
      setReadingId(null);
    }
  }

  return (
    <div
      className={`h-dvh bg-slate-950 bg-cover bg-center text-white ${admin ? "flex flex-col" : "flex"}`}
      style={{
        backgroundImage: `url('/dashboard9.avif')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {admin ? <NavBarHandler  /> : (
        <div className="hidden shrink-0 lg:flex">
          {manager ? <ManagerSideBar /> : <EmployeeSideBar />}
        </div>
      )}
      <main className="custom-scrollbar min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-y-contain">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-8">
          {!admin && (
            <div className="mb-4 flex items-center justify-between gap-3">
              <Link to="/" aria-label="EmpManage dashboard" className="lg:hidden">
                <img src="/ManagerLogo.png" alt="" className="h-10 w-24 rounded-lg object-cover" />
              </Link>
              <Link to="/notification" className="inline-flex items-center gap-2 text-sm font-medium text-cyan-200 hover:underline">
                <FiArrowLeft aria-hidden="true" /> Notifications
              </Link>
            </div>
          )}
          <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Announcements</h1>
              <p className="mt-1 text-sm text-slate-200">
                {admin ? "Publish updates to your organization." : manager ? "Read organization updates and publish to your team." : "Updates from your organization and team."}
              </p>
            </div>
            {canPublish && !composeOpen && (
              <button type="button" className={primary} onClick={() => { setComposeOpen(true); setFormError(""); }}>
                <FiPlus aria-hidden="true" /> Create announcement
              </button>
            )}
          </header>

          {notice && <p role="status" className="mb-4 rounded-lg border border-emerald-300/25 bg-emerald-400/10 px-3 py-2 text-sm text-emerald-100">{notice}</p>}
          {composeOpen && (
            <form onSubmit={publish} className="admin-dashboard-card mb-5 space-y-4 p-4 sm:p-5">
              <div>
                <h2 className="text-lg font-semibold">New announcement</h2>
                <p className="mt-1 text-sm text-slate-200">To {admin ? "all Managers and Employees in your organization" : "Employees assigned to your team"}.</p>
              </div>
              <label className="block space-y-1.5 text-sm font-semibold">
                <span>Title</span>
                <input name="title" required maxLength={120} className={field} />
              </label>
              <label className="block space-y-1.5 text-sm font-semibold">
                <span>Message</span>
                <textarea name="message" required maxLength={4000} rows={5} className={field} />
              </label>
              {formError && <p role="alert" className="text-sm text-rose-200">{formError}</p>}
              <div className="flex flex-wrap justify-end gap-3">
                <button type="button" className="rounded-lg border border-white/20 px-4 py-2.5 text-sm hover:bg-white/10" disabled={publishing} onClick={() => setComposeOpen(false)}>Cancel</button>
                <button type="submit" className={primary} disabled={publishing}>
                  <FiSend aria-hidden="true" /> {publishing ? "Publishing?" : "Publish announcement"}
                </button>
              </div>
            </form>
          )}

          {manager && (
            <div role="group" aria-label="Announcement view" className="mb-4 flex gap-2">
              {[["received", "Received"], ["published", "Published"]].map(([key, label]) => (
                <button key={key} type="button" aria-pressed={view === key} onClick={() => setView(key)}
                  className="task-glass px-4 py-2 text-sm font-semibold hover:bg-white/10 aria-pressed:border-cyan-300 aria-pressed:text-cyan-200">
                  {label}
                </button>
              ))}
            </div>
          )}

          {!result && <p role="status" className="admin-dashboard-card p-4 text-sm text-slate-200">Loading announcements?</p>}
          {result?.error && (
            <div role="alert" className="admin-dashboard-card mb-3 flex flex-wrap items-center justify-between gap-2 p-4 text-sm text-rose-200">
              <p>{result.error}</p>
              <button type="button" onClick={() => setRevision((value) => value + 1)} className="font-semibold underline">Retry</button>
            </div>
          )}
          {readError && <p role="alert" className="mb-3 text-sm text-rose-200">{readError}</p>}
          {result && !result.error && !items.length && (
            <p className="admin-dashboard-card p-4 text-sm text-slate-200">
              {view === "published" ? "You haven?t published any announcements yet." : "No announcements have been sent to you yet."}
            </p>
          )}

          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item._id} className="admin-dashboard-card flex items-start gap-3 p-4 sm:p-5">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-cyan-200/15 text-cyan-200"><FiBell aria-hidden="true" /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="break-words text-lg font-semibold">{item.title}</h2>
                    {view === "received" && !item.isRead && <span className="rounded-full bg-cyan-400/15 px-2 py-0.5 text-xs font-semibold text-cyan-200">New</span>}
                  </div>
                  <p className="mt-1 flex flex-wrap gap-x-2 text-xs text-slate-300">
                    {item.senderName && view === "received" && <span>{item.senderName} ?</span>}
                    {item.audience && <span>{item.audience === "organization" ? "Organization" : "Team"} ?</span>}
                    <time dateTime={item.createdAt}>{formatTaskDate(item.createdAt)}</time>
                  </p>
                  <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-100">{item.message}</p>
                  {view === "received" && !item.isRead && (
                    <button type="button" onClick={() => markRead(item._id)} disabled={Boolean(readingId)}
                      className="mt-3 text-sm font-semibold text-cyan-200 hover:underline disabled:opacity-50">
                      {readingId === item._id ? "Marking as read?" : "Mark as read"}
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  );
}
