import axios from "axios";
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { API_END_POINT } from "../constant";

export default function EmployeeNotificationsLayout() {
  const [unread, setUnread] = useState(0);
  const [revision, setRevision] = useState(0);
  const { pathname } = useLocation();
  const showingInbox = pathname.replace(/\/+$/, "").toLowerCase() === "/notification";

  useEffect(() => {
    if (showingInbox) return;
    const controller = new AbortController();
    let fetching = false;

    async function refresh() {
      if (fetching) return;
      fetching = true;
      try {
        const { data } = await axios.get(`${API_END_POINT}/employee/notifications/unread`, {
          withCredentials: true,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) setUnread(data.unread);
      } catch {
        // Keep the last known count if the connection drops.
      } finally {
        fetching = false;
      }
    }

    refresh();
    const timer = window.setInterval(refresh, 15000);
    window.addEventListener("focus", refresh);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [revision, showingInbox]);

  return <Outlet context={{ unread, setUnread, refreshUnread: () => setRevision((value) => value + 1) }} />;
}
