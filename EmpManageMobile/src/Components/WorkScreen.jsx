import React from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import AdminNav from '../Home/PrivateNavbar';
import ManagerNav from '../Manager/SideBar';
import EmployeeNav from '../Employee/EmployeeSideBar';
import GlassView from './GlassView';

export const cardStyle =
  'rounded-xl border border-white/20 bg-slate-950/60 p-4';
export const workStyles = StyleSheet.create({
  listContent: { gap: 10, paddingBottom: 20 },
  formContent: { paddingBottom: 20 },
  detailContent: { padding: 16, gap: 12 },
});

export function WorkCard({ className = '', glass = false, children }) {
  const admin = useSelector(state => state.user.user?.role === 'ADMIN');
  return admin || glass ? (
    <GlassView
      blur="2xl"
      className={`rounded-xl border-x-2 border-slate-500 bg-white/5 p-4 ${className}`}
    >
      {children}
    </GlassView>
  ) : (
    <View className={`${cardStyle} ${className}`}>{children}</View>
  );
}

export function Action({ label, onPress, primary = false, disabled = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      className={`rounded-xl border px-3 py-2.5 ${
        primary ? 'border-cyan-200 bg-cyan-200' : 'border-white/20 bg-white/10'
      } ${disabled ? 'opacity-50' : ''}`}
    >
      <Text
        className={`text-sm font-semibold ${
          primary ? 'text-slate-950' : 'text-cyan-100'
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Field({ label, multiline, ...props }) {
  return (
    <View className="gap-1.5">
      <Text className="font-semibold text-slate-100">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor="#94a3b8"
        multiline={multiline}
        className={`rounded-lg border border-white/20 bg-slate-950/50 px-3 py-2 text-white ${
          multiline ? 'min-h-[90px]' : ''
        }`}
        textAlignVertical={multiline ? 'top' : 'center'}
        {...props}
      />
    </View>
  );
}

export function LoadMessage({ loading, error, empty, retry }) {
  if (loading) return <ActivityIndicator color="#67e8f9" className="my-4" />;
  if (error)
    return (
      <View className="items-start gap-2 rounded-xl bg-rose-950/60 p-3">
        <Text accessibilityRole="alert" className="text-rose-100">
          {error}
        </Text>
        {retry && <Action label="Retry" onPress={retry} />}
      </View>
    );
  return empty ? (
    <Text className="rounded-xl bg-white/5 p-4 text-slate-200">{empty}</Text>
  ) : null;
}

export default function WorkScreen({
  title,
  detail = false,
  contentTint,
  children,
}) {
  const navigation = useNavigation();
  const role = useSelector(state => state.user.user?.role);
  const admin = role === 'ADMIN';
  const Nav =
    role === 'ADMIN' ? AdminNav : role === 'MANAGER' ? ManagerNav : EmployeeNav;
  const background = admin
    ? require('../assets/AdminMobile.jpg')
    : role === 'MANAGER'
    ? require('../assets/ManagerMobile.jpg')
    : require('../assets/empProfile1.png');
    
  return (
    <ImageBackground
      source={background}
      resizeMode="cover"
      className="flex-1 bg-slate-950"
    >
      <SafeAreaView
        edges={
          role === 'ADMIN' && !detail
            ? ['bottom', 'left', 'right']
            : ['top', 'bottom', 'left', 'right']
        }
        className={`flex-1 ${contentTint ?? (admin ? '' : '')}`}
      >
        {detail ? (
          <View className="flex-row items-center gap-3 border-b border-white/15 px-4 py-3">
            <Action label="Back" onPress={() => navigation.goBack()} />
            <Text className="flex-1 text-xl font-bold text-white">{title}</Text>
          </View>
        ) : (
          <Nav />
        )}
        {children}
      </SafeAreaView>
    </ImageBackground>
  );
}
