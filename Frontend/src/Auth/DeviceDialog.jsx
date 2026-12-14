import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiMonitor, FiSmartphone, FiX } from "react-icons/fi";

function time(value) {
  return new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export default function DeviceDialog({ data, onClose, onSelect, onAll, busy }) {
  const dialog = useRef(null);
  const [choice, setChoice] = useState("");
  const selected = data.devices.find(device => device.id === choice);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return createPortal(
    <dialog ref={dialog} aria-labelledby="devices-title"
      onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}
      className={`m-auto max-h-[90dvh] w-[94vw] max-w-lg border text-slate-100 shadow-2xl ${onAll
        ? "device-glass custom-scrollbar rounded-3xl border-white/25 p-4 sm:p-6"
        : "rounded-2xl border-slate-700 bg-slate-950 p-6 backdrop:bg-black/70"}`}>
      <div className="flex items-center justify-between gap-3">
        <h2 id="devices-title" className="text-xl font-bold">
          {onAll ? "Manage devices" : "Device limit reached"}
        </h2>
        <button aria-label="Close" disabled={busy} onClick={onClose}
          className={onAll ? "cursor-pointer rounded-full border border-white/15 bg-white/5 p-2 hover:bg-white/15" : "cursor-pointer p-2"}>
          <FiX size={20} />
        </button>
      </div>
      <p className="mt-2 text-sm text-slate-300">
        {data.devices.length} of {data.limit} devices signed in.{" "}
        {onAll ? "Choose another device to end its session." : "Choose one to sign out so you can continue here."}
      </p>
      <div className="my-5 grid gap-3">
        {data.devices.map(device => {
          const Icon = /Android|iPhone|iPad/.test(device.deviceName) ? FiSmartphone : FiMonitor;
          return (
            <label key={device.id} className={`flex items-center gap-3 rounded-xl border p-3 has-[input]:cursor-pointer ${onAll
              ? "border-white/15 bg-white/5 shadow-inner backdrop-blur-md transition-colors has-[input]:hover:border-sky-200/50 has-checked:border-sky-300 has-checked:bg-sky-400/20 focus-within:ring-2 focus-within:ring-sky-300"
              : "border-slate-700 bg-slate-900 has-checked:border-blue-400 has-checked:bg-blue-950"}`}>
              <Icon className="shrink-0 text-blue-300" size={23} />
              <span className="min-w-0 grow text-sm">
                <strong>{device.browser} on {device.deviceName}</strong>
                {device.current && <span className="ml-2 inline-block rounded-full border border-emerald-300/25 bg-emerald-400/10 px-2 py-0.5 text-xs text-emerald-200">This device</span>}
                <span className={`block break-all text-xs ${onAll ? "text-sky-100/80" : "text-slate-400"}`}>IP {device.ipAddress} / ID {device.id.slice(0, 6)}</span>
                <span className="mt-2 block text-xs text-slate-300">Signed in {time(device.createdAt)}</span>
                <span className="block text-xs text-slate-300">Last active {time(device.lastActiveAt)}</span>
              </span>
              {!device.current && <input type="radio" name="device" disabled={busy} checked={choice === device.id}
                onChange={() => setChoice(device.id)} />}
            </label>
          );
        })}
      </div>
      <button disabled={!selected || busy} onClick={() => onSelect(choice)}
        className={`w-full cursor-pointer rounded-lg p-3 font-semibold disabled:cursor-not-allowed ${onAll
          ? "border border-sky-200/30 bg-sky-500/30 backdrop-blur-md enabled:hover:bg-sky-500/45 disabled:opacity-60"
          : "bg-blue-600 disabled:opacity-40"}`}>
        {onAll ? "Sign out selected device" : "Sign out selected device and continue"}
      </button>
      {onAll && <button disabled={busy} onClick={onAll}
        className="mt-3 w-full cursor-pointer rounded-lg border border-rose-300/35 bg-rose-400/10 p-3 font-semibold text-rose-200 backdrop-blur-md hover:bg-rose-400/20">
        Sign out all devices
      </button>}
      <button disabled={busy} onClick={onClose} className="mt-3 w-full cursor-pointer p-1 text-sm text-slate-300">Cancel</button>
    </dialog>, document.body,
  );
}
