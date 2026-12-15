import { API_END_POINT } from '../constants';

const publicPaths = new Set([
  '/login',
  '/logout',
  '/register',
  '/reset-password',
]);
const refreshPath = '/refresh-token';

// Both Axios clients use the same native cookie jar. Keep one rotation in flight.
export function installSessionRefresh(
  clients,
  getSession,
  onExpired,
  onModeRequired,
) {
  let pending;
  let generation = 0;

  function refresh(session) {
    if (!pending) {
      pending = clients[0]
        .post(
          API_END_POINT + refreshPath,
          {},
          {
            withCredentials: true,
            timeout: 15000,
          },
        )
        .then(() => {
          generation++;
        })
        .catch(async error => {
          if (error.response?.status === 401 && session === getSession()) {
            await onExpired();
          }
          throw error;
        })
        .finally(() => {
          pending = undefined;
        });
    }
    return pending;
  }

  for (const client of clients) {
    client.interceptors.request.use(async config => {
      const url = client.getUri(config).split('?')[0];
      if (!url.startsWith(API_END_POINT + '/')) return config;
      config.withCredentials = true;
      const path = url.slice(API_END_POINT.length);
      if (path === refreshPath) return config;

      const session = getSession();
      if (publicPaths.has(path)) {
        // Avoid a late Set-Cookie overwriting a logout or a new login.
        if (pending) await pending.catch(() => {});
        return config;
      }
      if (pending) await pending;
      if (
        !session ||
        session !== getSession() ||
        (config.retried && config.sessionKey !== session)
      ) {
        throw new Error('Session changed');
      }
      config.sessionKey = session;
      config.generation = generation;
      return config;
    });

    client.interceptors.response.use(
      response => {
        const { sessionKey } = response.config;
        if (sessionKey && sessionKey !== getSession()) {
          throw new Error('Session changed');
        }
        return response;
      },
      async error => {
        const { config, response } = error;
        if (!config?.sessionKey || config.sessionKey !== getSession())
          throw error;
        if (
          response?.status === 403 &&
          response.data?.code === 'MODE_REQUIRED'
        ) {
          onModeRequired(response.data.mode);
        }
        if (
          response?.status !== 401 ||
          response.data?.code !== 'ACCESS_REQUIRED' ||
          config.retried ||
          config.signal?.aborted
        ) {
          throw error;
        }
        config.retried = true;
        // Another request may already have rotated the cookies for this response.
        if (config.generation === generation) await refresh(config.sessionKey);
        if (config.sessionKey !== getSession()) throw error;
        return client.request(config);
      },
    );
  }
}
