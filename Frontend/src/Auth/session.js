import { API_END_POINT } from "../constant.js";

const publicPaths = new Set(["/login", "/register", "/reset-password", "/logout"]);
const refreshPath = "/refresh-token";

export async function confirmLogin(client, sessionId) {
  try {
    const { data } = await client.get(API_END_POINT + "/sessions", {
      withCredentials: true,
      timeout: 15000,
    });
    return data.devices.some(device => device.current && (!sessionId || device.id === sessionId));
  } catch (error) {
    if (error.response?.status === 401) return false;
    throw error;
  }
}

export function installSessionRefresh(clients, currentUserId, onExpired) {
  let pending;
  let generation = 0;

  function refresh(userId) {
    if (!pending) {
      const rotate = async () => {
        if (userId !== currentUserId()) throw new Error("Session changed");
        await clients[0].post(API_END_POINT + refreshPath, {}, {
          withCredentials: true,
          timeout: 15000,
        });
        generation++;
      };

      // Tabs share cookies. Serialize rotations where Web Locks are available.
      const locks = globalThis.navigator?.locks;
      pending = (locks ? locks.request("employee-session-refresh", rotate) : rotate())
        .catch(async error => {
          if (error.response?.status === 401 && userId === currentUserId()) {
            await onExpired();
          }
          throw error;
        })
        .finally(() => { pending = undefined; });
    }
    return pending;
  }

  for (const client of clients) {
    client.interceptors.request.use(async config => {
      const url = new URL(client.getUri(config), window.location.origin);
      if (url.origin !== API_END_POINT) return config;

      config.withCredentials = true;
      if (url.pathname === refreshPath) return config;
      const userId = currentUserId();
      if (pending) await pending.catch(() => {});
      if (publicPaths.has(url.pathname)) return config;
      if (userId !== currentUserId()) throw new Error("Session changed");
      config.sessionUser = userId;
      config.generation = generation;
      return config;
    });

    client.interceptors.response.use(undefined, async error => {
      const { config, response } = error;
      if (response?.status === 403 && response.data?.code === "MODE_REQUIRED" && config?.sessionUser) {
        window.dispatchEvent(new Event("session-mode-changed"));
      }
      if (response?.status !== 401 || response.data?.code !== "ACCESS_REQUIRED" ||
          !config?.sessionUser || config.sessionUser !== currentUserId() || config.retried) {
        throw error;
      }
      config.retried = true;
      // A late 401 may belong to a request sent before a completed rotation.
      if (config.generation === generation) await refresh(config.sessionUser);
      if (config.sessionUser !== currentUserId()) throw error;
      return client.request(config);
    });
  }
}
