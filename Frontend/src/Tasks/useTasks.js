import { useEffect, useState } from "react";
import { taskApi, taskError } from "./taskApi";

export default function useTasks(endpoint, assignedTo) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState(null);
  const key = `${endpoint}:${assignedTo || ""}:${revision}`;

  useEffect(() => {
    const controller = new AbortController();
    taskApi.get(endpoint, {
      signal: controller.signal,
      params: assignedTo ? { assignedTo } : undefined,
    }).then(({ data }) => {
      if (!controller.signal.aborted) setResult({ key, tasks: data.tasks });
    }).catch((error) => {
      if (!controller.signal.aborted) setResult({ key, error: taskError(error, "Could not load tasks.") });
    });

    return () => controller.abort();
  }, [endpoint, assignedTo, key]);

  const current = result?.key === key ? result : null;
  return {
    tasks: current?.tasks ?? [],
    loading: !current,
    error: current?.error,
    reload: () => setRevision((value) => value + 1),
  };
}
