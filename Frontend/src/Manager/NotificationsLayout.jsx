import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { API_END_POINT } from "../constant";
import axios from "axios";

export default function NotificationsLayout() {
  const [counts, setCounts] = useState({});
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let fetching = false;

    async function refresh() {
      if (fetching) return;
      fetching = true;
      try {
        const { data } = await axios.get(`${API_END_POINT}/manager/notifications/unread`, {
          withCredentials: true,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) setCounts(data.counts);
      } catch {
        // Keep the previous badge if a refresh fails.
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
  }, [revision]);

  return <Outlet context={{ counts, refreshUnread: () => setRevision((value) => value + 1) }} />;
}
