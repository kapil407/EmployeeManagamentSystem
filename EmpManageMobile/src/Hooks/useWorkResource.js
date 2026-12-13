import { useCallback, useState } from "react";
import { AppState } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { apiError, workApi } from "../Utils/workApi";

// Fetch again when the screen regains focus. Poll only while it is open.
export default function useWorkResource(path, interval = 0) {
  const [result, setResult] = useState(null);
  const [revision, setRevision] = useState(0);
  useFocusEffect(useCallback(() => {
    if (!path) return;
    const controller = new AbortController();
    let fetching = false;
    async function load() {
      if (fetching || AppState.currentState === "background") return;
      fetching = true;
      try {
        const { data } = await workApi.get(path, { signal: controller.signal });
        if (!controller.signal.aborted) setResult({ path, revision, data });
      } catch (error) {
        if (!controller.signal.aborted) setResult((previous) => ({
          path, revision, data: previous?.path === path ? previous.data : null,
          error: apiError(error, "Could not load data."),
        }));
      } finally {
        fetching = false;
      }
    }
    load();
    const timer = interval ? setInterval(load, interval) : null;
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") load();
    });
    return () => {
      controller.abort();
      if (timer) clearInterval(timer);
      listener.remove();
    };
  }, [interval, path, revision]));
  const current = result?.path === path ? result : null;
  return { data: current?.data, error: current?.error, loading: current?.revision !== revision, reload: () => setRevision((value) => value + 1) };
}
