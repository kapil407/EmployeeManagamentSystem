import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setUser, setMode } from '../src/redux/UserSlice';
import { setEmployee } from '../src/redux/EmployeeSlice';
import { setLeave } from '../src/redux/LeaveSlice';
import { workApi } from '../src/Utils/workApi';

jest.mock('react-native-toast-message', () => ({ show: jest.fn() }));

test('a rejected refresh during app restore clears Redux and persisted account data', async () => {
  jest.useFakeTimers();
  const { setupMobileSession } = require('../src/Auth/mobileSession');
  const { default: store, persistor } = require('../src/redux/store');
  if (!persistor.getState().bootstrapped) {
    await new Promise(resolve => {
      const unsubscribe = persistor.subscribe(() => {
        if (persistor.getState().bootstrapped) {
          unsubscribe();
          resolve();
        }
      });
    });
  }
  jest.advanceTimersByTime(5000);
  jest.useRealTimers();
  setupMobileSession();
  const user = { _id: 'staff-1', role: 'EMPLOYEE' };
  store.dispatch(setUser(user));
  store.dispatch(setEmployee(user));
  store.dispatch(setMode('LEAVE'));
  store.dispatch(setLeave([{ reason: 'private' }]));
  await persistor.flush();
  expect(await AsyncStorage.getItem('persist:user')).not.toContain('LEAVE');
  const denied = jest.fn(async config => {
    const response = { status: 401, data: { code: 'ACCESS_REQUIRED' }, config };
    throw new axios.AxiosError('expired', null, config, null, response);
  });
  axios.defaults.adapter = denied;
  workApi.defaults.adapter = denied;
  await expect(workApi.get('/session-mode')).rejects.toThrow();
  expect(denied).toHaveBeenCalledTimes(2);
  expect(denied.mock.calls[1][0].url).toMatch(/refresh-token$/);
  expect(store.getState().user.user).toBeNull();
  expect(store.getState().user.mode).toBeNull();
  expect(store.getState().employee.employee).toEqual([]);
  expect(await AsyncStorage.getItem('persist:user')).not.toContain('staff-1');
  expect(await AsyncStorage.getItem('persist:employee')).not.toContain(
    'staff-1',
  );
  expect(await AsyncStorage.getItem('persist:leave')).not.toContain('private');
});
