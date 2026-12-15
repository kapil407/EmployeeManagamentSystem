import React from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { FontAwesome6 } from '@react-native-vector-icons/fontawesome6';
import GlassView from '../Components/GlassView';

export default function DevicePicker({
  devices,
  limit,
  busy,
  onChoose,
  onCancel,
  onAll,
}) {
  if (!devices) return null;
  return (
    <Modal
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (!busy) onCancel();
      }}
    >
      <View className="flex-1 justify-center bg-black/65 px-5">
        <GlassView
          blur="xl"
          className="max-h-[85%] rounded-3xl border border-white/25 bg-slate-950/90"
        >
          <View className="shrink bg-slate-950/65 p-5">
            <View className="flex-row items-center justify-between">
              <Text className="text-xl font-bold text-white">
                {onAll ? 'Manage devices' : 'Device limit reached'}
              </Text>
              {busy && <ActivityIndicator color="#7dd3fc" />}
            </View>
            <Text className="my-3 text-slate-200">
              {onAll
                ? devices.length + ' of ' + limit + ' devices signed in'
                : 'Choose a device to sign out and continue here.'}
            </Text>
            <ScrollView>
              {devices.map(device => (
                <View
                  key={device.id}
                  className="mb-3 rounded-2xl border border-white/15 bg-white/5 p-3"
                >
                  <View className="flex-row items-center gap-2">
                    <FontAwesome6
                      name={
                        /Android|iOS|iPhone|iPad/.test(device.deviceName)
                          ? 'mobile-screen'
                          : 'desktop'
                      }
                      iconStyle="solid"
                      color="#7dd3fc"
                      size={17}
                    />
                    <Text className="flex-1 font-bold text-white">
                      {device.browser} on {device.deviceName}
                    </Text>
                    {device.current && (
                      <Text className="text-xs font-bold text-emerald-300">
                        This device
                      </Text>
                    )}
                  </View>
                  <Text className="mt-2 text-xs text-sky-200">
                    IP {device.ipAddress} / ID {device.id.slice(0, 6)}
                  </Text>
                  <Text className="mt-1 text-xs text-slate-200">
                    Signed in {new Date(device.createdAt).toLocaleString()}
                  </Text>
                  <Text className="mt-1 text-xs text-slate-200">
                    Last active {new Date(device.lastActiveAt).toLocaleString()}
                  </Text>
                  {!device.current && (
                    <TouchableOpacity
                      accessibilityRole="button"
                      disabled={busy}
                      onPress={() => onChoose(device.id)}
                      className="mt-3 rounded-xl bg-sky-400/15 px-2 py-3"
                    >
                      <Text className="text-center font-semibold text-sky-200">
                        {onAll ? 'Sign out device' : 'Sign out and continue'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </ScrollView>
            {onAll && (
              <TouchableOpacity
                accessibilityRole="button"
                disabled={busy}
                onPress={onAll}
                className="rounded-xl border border-rose-300/40 bg-rose-400/10 p-3"
              >
                <Text className="text-center font-bold text-rose-200">
                  Sign out all devices
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              accessibilityRole="button"
              onPress={onCancel}
              disabled={busy}
              className="pt-4 pb-1"
            >
              <Text className="text-center font-semibold text-white">
                {onAll ? 'Close' : 'Cancel'}
              </Text>
            </TouchableOpacity>
          </View>
        </GlassView>
      </View>
    </Modal>
  );
}
