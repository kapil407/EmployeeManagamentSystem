import axios from 'axios';
import { API_END_POINT } from '../src/constants';
import { installSessionRefresh } from '../src/Auth/session';

function setup(refreshStatus = 200) {
  let session = 'user:1';
  const expired = jest.fn(() => {
    session = null;
  });
  const mode = jest.fn();
  const calls = [];
  const adapter = async config => {
    const path = config.url.replace(API_END_POINT, '');
    calls.push({ path, config });
    let status = 401;
    let data = { code: 'ACCESS_REQUIRED' };
    if (path === '/refresh-token') {
      await new Promise(resolve => setTimeout(resolve, 10));
      status = refreshStatus;
    } else if (path === '/restricted') {
      status = 403;
      data = { code: 'MODE_REQUIRED', mode: 'PENDING' };
    } else if (path === '/slow' && !config.retried) {
      await new Promise(resolve => setTimeout(resolve, 60));
    } else if (config.retried && path !== '/always') {
      status = 200;
    }
    const response = { config, status, data };
    if (status !== 200)
      throw new axios.AxiosError('denied', null, config, null, response);
    return response;
  };
  const api = axios.create({ adapter });
  const work = axios.create({ adapter, baseURL: API_END_POINT });
  installSessionRefresh([api, work], () => session, expired, mode);
  return {
    api,
    work,
    calls,
    expired,
    mode,
    changeUser: () => {
      session = 'user:2';
    },
  };
}

test('two clients, including a delayed 401, share one refresh and preserve body and credentials', async () => {
  const { api, work, calls } = setup();
  await Promise.all([
    api.get(API_END_POINT + '/profile'),
    work.patch('/session-mode', { mode: 'WORK' }),
    work.get('/slow'),
  ]);
  expect(calls.filter(c => c.path === '/refresh-token')).toHaveLength(1);
  expect(calls).toHaveLength(7);
  expect(calls.every(c => c.config.withCredentials)).toBe(true);
  const attempts = calls.filter(c => c.path === '/session-mode');
  expect(attempts[1].config.data).toEqual(attempts[0].config.data);
});

test.each([401, 500])(
  'refresh %s only clears a definitively expired session',
  async status => {
    const { api, work, expired, calls } = setup(status);
    await Promise.all([
      expect(work.get('/session-mode')).rejects.toThrow(),
      expect(api.get(API_END_POINT + '/profile')).rejects.toThrow(),
    ]);
    expect(calls).toHaveLength(3);
    expect(expired).toHaveBeenCalledTimes(status === 401 ? 1 : 0);
  },
);

test('mode, login, logout and unrelated services never trigger a rotation', async () => {
  const { api, work, mode, calls } = setup();
  for (const path of ['/login', '/logout', '/register', '/restricted']) {
    await expect(work.post(path)).rejects.toThrow();
  }
  await expect(api.get('https://example.com/profile')).rejects.toThrow();
  expect(calls).toHaveLength(5);
  expect(mode).toHaveBeenCalledWith('PENDING');
  expect(calls[4].config.withCredentials).toBeUndefined();
});

test('retry is bounded and old requests cannot be replayed after switching sessions', async () => {
  const { work, changeUser, calls } = setup();
  await expect(work.get('/always')).rejects.toThrow();
  expect(calls).toHaveLength(3);
  const delayed = work.get('/slow');
  await new Promise(resolve => setTimeout(resolve, 5));
  changeUser();
  await expect(delayed).rejects.toThrow();
  expect(calls).toHaveLength(4);
});
