import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  AppState,
  ImageBackground,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { workApi, apiError } from '../Utils/workApi';
import { setMode } from '../redux/UserSlice';
import { signOutLocally } from './mobileSession';
import GlassView from '../Components/GlassView';

const SessionContext = React.createContext(null);

export function LeaveModeAction() {
  const { choose, busy, onLeave } = React.useContext(SessionContext);
  return (
    <TouchableOpacity
      accessibilityRole="button"
      disabled={busy || onLeave}
      className="rounded-xl bg-sky-400/15 px-3 py-2"
      onPress={() =>
        Alert.alert(
          'Start working?',
          'This marks attendance and opens the dashboard. Unsaved leave details will be lost.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Start Working', onPress: () => choose('WORK') },
          ],
        )
      }
    >
      <Text className="font-semibold text-sky-100">
        {onLeave ? 'Approved leave today' : 'Switch to Work Mode'}
      </Text>
    </TouchableOpacity>
  );
}

export default function SessionGate({ children }) {
  const { user, mode } = useSelector(state => state.user);
  const dispatch = useDispatch();
  const [busy, setBusy] = useState(false);
  const [onLeave, setOnLeave] = useState(false);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const changing = useRef(false);
  const request = useRef(null);

  useEffect(() => {
    if (!user?._id) return;
    async function check() {
      if (changing.current) return;
      request.current?.abort();
      const controller = new AbortController();
      request.current = controller;
      try {
        const { data } = await workApi.get('/session-mode', {
          signal: controller.signal,
          timeout: 15000,
        });
        if (controller.signal.aborted) return;
        setOnLeave(data.onLeave);
        setError('');
        dispatch(setMode(data.mode));
      } catch {
        if (!controller.signal.aborted)
          setError('Could not verify your session. Check your connection.');
      }
    }
    check();
    const listener = AppState.addEventListener('change', state => {
      if (state === 'active') check();
    });
    return () => {
      request.current?.abort();
      listener.remove();
    };
  }, [user?._id, retry, dispatch]);

  async function choose(next) {
    if (changing.current) return;
    changing.current = true;
    request.current?.abort();
    setBusy(true);
    try {
      if (next === 'LOGOUT') {
        await workApi.post('/logout', {});
        await signOutLocally();
      } else {
        const { data } = await workApi.patch('/session-mode', { mode: next });
        dispatch(setMode(data.mode));
      }
    } catch (err) {
      if (err.response?.data?.onLeave) setOnLeave(true);
      if (err.response?.data?.mode === 'WORK') dispatch(setMode('WORK'));
      else Alert.alert('Session', apiError(err, 'Please try again.'));
    } finally {
      setBusy(false);
      changing.current = false;
    }
  }

  if (!user || mode === 'WORK' || mode === 'LEAVE') {
    return (
      <SessionContext.Provider value={{ choose, busy, onLeave }}>
        {children}
      </SessionContext.Provider>
    );
  }

  return (
    <ImageBackground
      source={require('../assets/publicMobile.jpg')}
      className="flex-1 justify-center bg-slate-950 px-5"
    >
      <GlassView className="rounded-3xl border border-white/20 bg-slate-950/80 p-5">
        {mode === 'PENDING' ? (
          <View>
            <Text className="font-semibold text-sky-200">
              Welcome back, {user.name}
            </Text>
            <Text className="my-4 text-2xl font-bold text-white">
              How would you like to continue?
            </Text>
            <TouchableOpacity
              disabled={busy || onLeave}
              onPress={() => choose('WORK')}
              className="rounded-2xl border border-sky-300/40 bg-sky-400/20 p-4"
            >
              <Text className="text-lg font-bold text-white">
                Start Working
              </Text>
              <Text className="mt-1 text-slate-200">
                {onLeave
                  ? 'You have approved leave today.'
                  : 'Check in and open your dashboard.'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              disabled={busy}
              onPress={() => choose('LEAVE')}
              className="mt-3 rounded-2xl border border-white/20 bg-white/10 p-4"
            >
              <Text className="text-lg font-bold text-white">
                Apply for Leave
              </Text>
              <Text className="mt-1 text-slate-200">
                View or request leave without checking in.
              </Text>
            </TouchableOpacity>
          </View>
        ) : error ? (
          <View>
            <Text className="text-white">{error}</Text>
            <TouchableOpacity
              className="mt-3 rounded-xl bg-blue-600 p-3"
              onPress={() => {
                setError('');
                setRetry(n => n + 1);
              }}
            >
              <Text className="text-center font-bold text-white">Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ActivityIndicator color="#7dd3fc" />
        )}
        <TouchableOpacity
          disabled={busy}
          onPress={() => choose('LOGOUT')}
          className="mt-4 py-2"
        >
          <Text className="text-center font-semibold text-white">Logout</Text>
        </TouchableOpacity>
      </GlassView>
    </ImageBackground>
  );
}
