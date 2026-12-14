import { useEffect, useRef, useState } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { FiArrowRight, FiBriefcase, FiCalendar, FiLogOut } from "react-icons/fi";
import axios from "axios";
import { API_END_POINT } from "../constant.js";
import { signOutLocally } from "./signOut.js";

const modeUrl = API_END_POINT + "/session-mode";
const leavePages = ["/apply-leave", "/my-profile", "/edite-profile"];

export default function SessionGate({ children }) {
  const user = useSelector(state => state.user.user);
  const [session, setSession] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  const dialog = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    let request;
    async function load() {
      request?.abort();
      const controller = new AbortController();
      request = controller;
      try {
        const { data } = await axios.get(modeUrl, { signal: controller.signal });
        if (!controller.signal.aborted) {
          setSession(data);
          setError("");
        }
      } catch {
        if (!controller.signal.aborted) setError("Unable to load your session. Please retry.");
      }
    }
    load();
    window.addEventListener("session-mode-changed", load);
    window.addEventListener("focus", load);
    return () => {
      request?.abort();
      window.removeEventListener("session-mode-changed", load);
      window.removeEventListener("focus", load);
    };
  }, []);

  useEffect(() => {
    if (confirm) dialog.current?.showModal();
  }, [confirm]);

  async function choose(mode) {
    setError("");
    setBusy(true);
    try {
      if (mode === "LOGOUT") {
        await axios.post(API_END_POINT + "/logout", {});
        await signOutLocally();
        return;
      }
      const { data } = await axios.patch(modeUrl, { mode });
      setSession({ ...session, ...data });
      setConfirm(false);
      navigate(data.mode === "WORK" ? "/" : "/apply-leave", { replace: true });
    } catch (err) {
      const result = err.response?.data;
      if (result?.mode === "WORK") {
        setSession(result);
        navigate("/", { replace: true });
      } else {
        setError(result?.message || "Couldn't complete your request. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  if (!session && !error) {
    return <main role="status" className="grid min-h-dvh place-items-center bg-slate-950 text-slate-200">Checking your session...</main>;
  }

  if (session?.mode === "WORK") return children;

  if (session?.mode === "LEAVE") {
    if (!leavePages.includes(pathname)) return <Navigate replace to="/apply-leave" />;
    return (
      <>
        <Outlet context={{ leaveMode: true, onLeave: session.onLeave,
          startWork: () => { setError(""); setConfirm(true); } }} />
        {confirm && (
          <dialog ref={dialog} aria-labelledby="start-title" onCancel={event => {
            event.preventDefault();
            if (!busy) setConfirm(false);
          }} className="device-glass m-auto w-[92vw] max-w-md rounded-3xl border border-white/20 p-6 text-white">
            <h2 id="start-title" className="text-xl font-bold">Start working?</h2>
            <p className="my-4 text-sm text-slate-200">{session.hasCheckIn ? "Your existing check-in will be kept." : "This will mark your attendance."} Your dashboard will open. Any unsaved leave form will be lost.</p>
            {error && <p role="alert" className="mb-4 text-rose-200">{error}</p>}
            <div className="flex justify-end gap-3">
              <button disabled={busy} onClick={() => setConfirm(false)} className="cursor-pointer rounded-xl px-4 py-2 hover:bg-white/10">Cancel</button>
              <button disabled={busy} onClick={() => choose("WORK")} className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 font-semibold hover:bg-blue-500">Start Working</button>
            </div>
          </dialog>
        )}
      </>
    );
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-[url('/login3.jpg')] bg-cover bg-center p-4 text-white">
      <section role="dialog" aria-labelledby="purpose-title" className="device-glass w-full max-w-lg rounded-3xl border border-white/20 p-6 sm:p-8">
        <p className="mb-2 text-sm font-semibold text-sky-200">Welcome back, {user.name}</p>
        <h1 id="purpose-title" className="text-2xl font-bold">How would you like to continue?</h1>
        {session && (
          <div className="my-6 grid gap-3">
            <button disabled={busy || session.onLeave} onClick={() => choose("WORK")}
              className="flex cursor-pointer items-center gap-4 rounded-2xl border border-sky-300/35 bg-sky-400/15 p-4 text-left enabled:hover:bg-sky-400/25 disabled:cursor-not-allowed disabled:opacity-70">
              <FiBriefcase size={24} className="shrink-0 text-sky-200" />
              <span className="grow"><strong>Start Working</strong>
                <span className="mt-1 block text-sm text-slate-200">{session.onLeave ? "You have approved leave today." : session.hasCheckIn ? "Open your dashboard without checking in again." : "Check in and open your dashboard."}</span>
              </span>
              <FiArrowRight className="shrink-0" />
            </button>
            <button disabled={busy} onClick={() => choose("LEAVE")}
              className="flex cursor-pointer items-center gap-4 rounded-2xl border border-white/20 bg-white/5 p-4 text-left hover:bg-white/10">
              <FiCalendar size={24} className="shrink-0 text-teal-200" />
              <span className="grow"><strong>Apply for Leave</strong>
                <span className="mt-1 block text-sm text-slate-200">Apply or check your leave history without checking in.</span>
              </span>
              <FiArrowRight className="shrink-0" />
            </button>
          </div>
        )}
        {error && <p role="alert" className="my-4 text-rose-200">{error}{" "}
          <button className="cursor-pointer underline" onClick={() => window.location.reload()}>Reload</button>
        </p>}
        <button disabled={busy} className="mx-auto flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm hover:bg-white/10" onClick={() => choose("LOGOUT")}>
          <FiLogOut /> Logout
        </button>
      </section>
    </main>
  );
}

