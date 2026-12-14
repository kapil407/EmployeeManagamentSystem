import { FaBriefcase } from "react-icons/fa";

export default function LeaveModeControls({ startWork, onLeave }) {
  return (
    <div className="mx-1 rounded-xl border border-white/15 bg-white/5 p-3 text-white backdrop-blur-sm">
      <p className="text-base font-semibold">Leave Mode</p>
      <p className="mt-1 text-xs text-slate-200">
        {onLeave ? "Approved leave today" : "No check-in from this session"}
      </p>
      {!onLeave && (
        <button type="button" onClick={startWork}
          className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white/15 px-2 py-2 text-sm font-semibold transition-colors hover:bg-white/25 focus-visible:outline-sky-300">
          <FaBriefcase aria-hidden="true" /> Switch to Work Mode
        </button>
      )}
    </div>
  );
}
