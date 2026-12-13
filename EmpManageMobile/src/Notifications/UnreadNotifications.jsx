import React, { createContext, useContext, useEffect, useState } from "react";
import { AppState, Text, View } from "react-native";
import { workApi } from "../Utils/workApi";

const UnreadContext = createContext({ unread: 0, refreshUnread: () => {} });

export function UnreadNotificationsProvider({ role, children }) {
  const [unread, setUnread] = useState(0);
  const [counts, setCounts] = useState({});
  const [revision, setRevision] = useState(0);
  const endpoint = role === "MANAGER" ? "/manager/notifications/unread"
    : role === "EMPLOYEE" ? "/employee/notifications/unread" : null;

  useEffect(() => {
    if (!endpoint) return;
    const controller = new AbortController();
    let fetching = false;
    async function refresh() {
      if (fetching || AppState.currentState === "background") return;
      fetching = true;
      try {
        const { data } = await workApi.get(endpoint, { signal: controller.signal });
        const count = data.unread ?? Object.values(data.counts ?? {}).reduce((sum, value) => sum + value, 0);
        if (!controller.signal.aborted) {
          setUnread(count);
          setCounts(data.counts ?? {});
        }
      } catch {
        // Keep the last count when the connection is unavailable.
      } finally {
        fetching = false;
      }
    }
    refresh();
    const timer = setInterval(refresh, 15000);
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    return () => {
      controller.abort();
      clearInterval(timer);
      listener.remove();
    };
  }, [endpoint, revision]);

  return (
    <UnreadContext.Provider value={{ unread, counts, refreshUnread: () => setRevision((value) => value + 1) }}>
      {children}
    </UnreadContext.Provider>
  );
}

export const useUnreadNotifications = () => useContext(UnreadContext);

export function UnreadBadge({ count }) {
  if (!count) return null;
  return (
    <View className="min-w-[20px] items-center rounded-full bg-rose-600 px-1.5 py-0.5">
      <Text className="text-xs font-bold text-white">{count > 99 ? "99+" : count}</Text>
    </View>
  );
}
