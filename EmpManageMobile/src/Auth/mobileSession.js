import axios from 'axios';
import Toast from 'react-native-toast-message';
import store, { persistor } from '../redux/store';
import { clearUser, setMode } from '../redux/UserSlice';
import { clearEmployee } from '../redux/EmployeeSlice';
import { clearDepartment } from '../redux/DepartmentSlice';
import { clearManager } from '../redux/ManagerSlice';
import { clearLeave } from '../redux/LeaveSlice';
import { workApi } from '../Utils/workApi';
import { installSessionRefresh } from './session';

export function signOutLocally() {
  for (const clear of [
    clearUser,
    clearEmployee,
    clearDepartment,
    clearManager,
    clearLeave,
  ]) {
    store.dispatch(clear());
  }
  return persistor.flush();
}

export function setupMobileSession() {
  installSessionRefresh(
    [axios, workApi],
    () => {
      const { user, revision } = store.getState().user;
      return user?._id ? user._id + ':' + revision : null;
    },
    async () => {
      await signOutLocally();
      Toast.show({
        type: 'info',
        text1: 'Session expired. Please log in again.',
      });
    },
    mode => store.dispatch(setMode(mode)),
  );
}
