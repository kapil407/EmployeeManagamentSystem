import React, { useState } from 'react';
import { Alert, Text, TouchableOpacity } from 'react-native';
import { FontAwesome6 } from '@react-native-vector-icons/fontawesome6';
import { apiError, workApi } from '../Utils/workApi';
import { signOutLocally } from './mobileSession';
import DevicePicker from './DevicePicker';

export default function ManageDevices({ children, admin = false }) {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);

  async function manage(id) {
    if (busy) return;
    setBusy(true);
    try {
      if (id === 'all') {
        await workApi.delete('/sessions');
        await signOutLocally();
        return;
      }
      if (id) {
        await workApi.delete('/sessions/' + id);
        setData(previous => ({
          ...previous,
          devices: previous.devices.filter(device => device.id !== id),
        }));
      } else {
        const response = await workApi.get('/sessions');
        setData(response.data);
      }
    } catch (error) {
      if (error.response?.status === 404) setData(null);
      if (error.response?.status !== 401) {
        Alert.alert(
          'Manage devices',
          apiError(error, 'Unable to manage devices. Please try again.'),
        );
      }
    } finally {
      setBusy(false);
    }
  }

  function confirm(id) {
    const all = id === 'all';
    const device = data.devices.find(item => item.id === id);
    if (!all && (!device || device.current)) return;
    Alert.alert(
      all ? 'Sign out everywhere?' : 'Sign out this device?',
      all
        ? 'You will also be signed out of this phone.'
        : device.browser +
            ' on ' +
            device.deviceName +
            ' (' +
            id.slice(0, 6) +
            ') will need to log in again.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign out', style: 'destructive', onPress: () => manage(id) },
      ],
    );
  }

  const open = () => manage();
  return (
    <>
      {children ? (
        children(open)
      ) : (
        <TouchableOpacity
          accessibilityRole="button"
          disabled={busy}
          onPress={open}
          className={
            admin
              ? 'flex-row items-center justify-center gap-2 rounded-xl border border-slate-600 bg-sky-300 px-3 py-3'
              : 'flex-row items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3'
          }
        >
          <FontAwesome6
            name="desktop"
            size={17}
            iconStyle="solid"
            color={admin ? '#082f49' : '#ffffff'}
          />
          <Text
            className={
              admin ? 'font-bold text-sky-950' : 'font-bold text-white'
            }
          >
            Manage devices
          </Text>
        </TouchableOpacity>
      )}
      <DevicePicker
        devices={data?.devices}
        limit={data?.limit}
        busy={busy}
        onChoose={confirm}
        onAll={() => confirm('all')}
        onCancel={() => setData(null)}
      />
    </>
  );
}
