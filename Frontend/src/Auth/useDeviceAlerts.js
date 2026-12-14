import { useEffect } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { API_END_POINT } from "../constant.js";

export default function useDeviceAlerts() {
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    function markActive() { active = true; }

    async function check() {
      if (document.hidden || !active) return;
      active = false;
      try {
        const { data } = await axios.get(API_END_POINT + "/sessions", {
          signal: controller.signal,
        });
        const current = data.devices.find(device => device.current);
        if (!current || controller.signal.aborted) return;
        const key = "device-alerts-" + current.id;
        const seen = JSON.parse(sessionStorage.getItem(key) || "[]");
        for (const device of data.alerts) {
          if (seen.includes(device.id)) continue;
          toast.warning(
            "New login on " + device.browser + " for " + device.deviceName +
            " from " + device.ipAddress + " at " + new Date(device.createdAt).toLocaleString() + ". If this was not you, open Manage devices in your profile.",
            { toastId: device.id, autoClose: false },
          );
        }
        sessionStorage.setItem(key, JSON.stringify(data.alerts.map(device => device.id)));
      } catch {
        // Retry on the next active interval. Session expiry is handled by Axios.
      }
    }

    function onFocus() { markActive(); check(); }
    check();
    const timer = setInterval(check, 60000);
    window.addEventListener("focus", onFocus);
    window.addEventListener("pointerdown", markActive);
    window.addEventListener("keydown", markActive);
    return () => {
      controller.abort();
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("pointerdown", markActive);
      window.removeEventListener("keydown", markActive);
    };
  }, []);
}
