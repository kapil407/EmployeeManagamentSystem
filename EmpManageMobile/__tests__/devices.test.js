import React from 'react';
import { Alert, Text, TouchableOpacity } from 'react-native';
import { act, create } from 'react-test-renderer';
import ManageDevices from '../src/Auth/ManageDevices';
import DevicePicker from '../src/Auth/DevicePicker';
import { workApi } from '../src/Utils/workApi';
import { signOutLocally } from '../src/Auth/mobileSession';

jest.mock('../src/Auth/mobileSession', () => ({ signOutLocally: jest.fn() }));
jest.mock('@react-native-community/blur', () => ({ BlurView: 'BlurView' }));
jest.mock('@react-native-vector-icons/fontawesome6', () => ({
  FontAwesome6: 'Icon',
}));

jest.setTimeout(20000);

afterEach(() => jest.restoreAllMocks());

test('current session stays signed in until sign out all is confirmed', async () => {
  const device = {
    createdAt: new Date(),
    lastActiveAt: new Date(),
    browser: 'EmpManage',
    deviceName: 'Android',
  };
  const devices = [
    { ...device, id: 'phone1', current: true },
    { ...device, id: 'other2', current: false },
  ];
  jest.spyOn(workApi, 'get').mockResolvedValue({ data: { devices, limit: 3 } });
  const remove = jest
    .spyOn(workApi, 'delete')
    .mockResolvedValue({ data: { success: true } });
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  let view;
  await act(async () => {
    view = create(<ManageDevices />);
  });
  await act(async () => view.root.findByType(TouchableOpacity).props.onPress());
  const picker = () => view.root.findByType(DevicePicker).props;
  const labels = () => view.root.findAllByType(Text).map(t => t.props.children);
  expect(labels()).toContain('This device');
  expect(labels().filter(label => label === 'Sign out device')).toHaveLength(1);
  picker().onChoose('phone1');
  expect(alert).not.toHaveBeenCalled();
  picker().onChoose('other2');
  expect(remove).not.toHaveBeenCalled();
  await act(async () => alert.mock.calls[0][2][1].onPress());
  expect(remove).toHaveBeenCalledWith('/sessions/other2');
  expect(picker().devices).toEqual([devices[0]]);
  expect(signOutLocally).not.toHaveBeenCalled();
  picker().onAll();
  await act(async () => alert.mock.calls[1][2][1].onPress());
  expect(remove).toHaveBeenCalledWith('/sessions');
  expect(signOutLocally).toHaveBeenCalledTimes(1);
  await act(async () => view.unmount());
});
