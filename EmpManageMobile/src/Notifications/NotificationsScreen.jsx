import { ScreenFlatList } from '../Components/ScreenScroll';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import WorkScreen, {
  Action,
  LoadMessage,
  cardStyle,
  workStyles,
} from '../Components/WorkScreen';
import useWorkResource from '../Hooks/useWorkResource';
import { apiError, displayDate, workApi } from '../Utils/workApi';
import { useUnreadNotifications } from './UnreadNotifications';

const managerTabs = [
  ['leave', 'Leave'],
  ['tasks', 'Tasks'],
  ['announcement', 'Announcements'],
];
const employeeTabs = [
  ['all', 'All'],
  ['unread', 'Unread'],
  ['read', 'Read'],
];

export default function NotificationsScreen({ navigation }) {
  const manager = useSelector(state => state.user.user.role === 'MANAGER');
  const [tab, setTab] = useState(manager ? 'leave' : 'all');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { refreshUnread, counts } = useUnreadNotifications();
  const endpoint = manager
    ? `/manager/notifications/${tab}`
    : '/employee/notifications';
  const resource = useWorkResource(endpoint, 15000);
  const items = resource.data?.notifications ?? [];
  const unread = items.filter(item => !item.isRead).length;
  const visible =
    manager || tab === 'all'
      ? items
      : items.filter(item => item.isRead === (tab === 'read'));

  async function update(item, dismiss = false) {
    if (busy) return;
    setError('');
    setBusy(true);
    const id = item && encodeURIComponent(manager ? item._id : item.key);
    const path = id ? `${endpoint}/${id}` : endpoint;
    try {
      if (dismiss) await workApi.delete(path);
      else await workApi.patch(`${path}/read`);
    } catch (failure) {
      setError(
        apiError(
          failure,
          dismiss
            ? 'Could not dismiss the notification.'
            : 'Could not mark the notification as read.',
        ),
      );
    } finally {
      resource.reload();
      refreshUnread();
      setBusy(false);
    }
  }

  return (
    <WorkScreen className="">
      <View className="flex-1 px-4 pt-3 ">
        <View className="mb-3 flex-row flex-wrap items-center justify-between gap-2">
          <Text className="text-2xl font-bold text-white">Notifications</Text>
          <Action
            label="Announcements"
            onPress={() => navigation.navigate('announcements')}
          />
        </View>
        {!manager && (
          <View className="mb-3 flex-row flex-wrap items-center justify-between gap-2">
            <Text className="text-sm text-cyan-100">
              {unread} unread ? {items.length} total
            </Text>
            <Action
              label="Mark all as read"
              disabled={busy || !unread}
              onPress={() => update()}
            />
          </View>
        )}
        <View className="mb-3 flex-row flex-wrap gap-2">
          {(manager ? managerTabs : employeeTabs).map(([value, label]) => (
            <Action
              key={value}
              label={
                manager && counts?.[value]
                  ? `${label} (${counts[value]})`
                  : label
              }
              primary={tab === value}
              disabled={busy}
              onPress={() => {
                setTab(value);
                setError('');
              }}
            />
          ))}
        </View>
        {error && (
          <Text accessibilityRole="alert" className="mb-2 text-rose-200">
            {error}
          </Text>
        )}
        <ScreenFlatList
          data={visible}
          keyExtractor={item => (manager ? item._id : item.key)}
          onRefresh={resource.reload}
          refreshing={resource.loading}
          contentContainerStyle={workStyles.listContent}
          ListHeaderComponent={
            resource.error && visible.length ? (
              <LoadMessage error={resource.error} retry={resource.reload} />
            ) : null
          }
          ListEmptyComponent={
            <LoadMessage
              loading={resource.loading}
              error={resource.error}
              retry={resource.reload}
              empty="No notifications here yet."
            />
          }
          renderItem={({ item }) => {
            const taskId =
              manager && tab === 'tasks'
                ? item._id
                : !manager && item.type === 'task'
                ? item.referenceId
                : null;
            const leave = manager ? tab === 'leave' : item.type === 'leave';
            const title =
              !manager || tab !== 'leave'
                ? item.title
                : `${item.name || 'Employee'} requested ${
                    item.leaveType
                  } leave`;
            const message =
              !manager || tab === 'announcement'
                ? item.message
                : tab === 'leave'
                ? `${displayDate(item.startDate)} ? ${displayDate(
                    item.endDate,
                  )} ? ${item.status}`
                : `Assigned by Admin ? ${item.status} ? Due ${displayDate(
                    item.dueDate,
                  )}`;
            return (
              <View className={`${cardStyle} gap-2`}>
                <View className="flex-row flex-wrap items-start justify-between gap-2">
                  <Text className="flex-1 text-base font-bold text-white">
                    {title}
                  </Text>
                  {!item.isRead && (
                    <Text className="rounded-lg bg-cyan-300/15 px-2 py-1 text-xs text-cyan-100">
                      New
                    </Text>
                  )}
                </View>
                <Text className="text-sm text-slate-100">{message}</Text>
                <Text className="text-xs text-slate-300">
                  {displayDate(item.createdAt)}
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {taskId && (
                    <Action
                      label="Open task"
                      disabled={busy}
                      onPress={async () => {
                        if (!item.isRead) await update(item);
                        navigation.navigate('task-details', { taskId });
                      }}
                    />
                  )}
                  {leave && (
                    <Action
                      label="View leave"
                      onPress={() =>
                        navigation.navigate(manager ? 'leave' : 'apply-leave')
                      }
                    />
                  )}
                  {!manager && item.type === 'attendance' && (
                    <Action
                      label="Attendance"
                      onPress={() => navigation.navigate('my-attendence')}
                    />
                  )}
                  {!item.isRead && (
                    <Action
                      label="Mark as read"
                      disabled={busy}
                      onPress={() => update(item)}
                    />
                  )}
                  {!manager && (
                    <Action
                      label="Dismiss"
                      disabled={busy}
                      onPress={() => update(item, true)}
                    />
                  )}
                </View>
              </View>
            );
          }}
        />
      </View>
    </WorkScreen>
  );
}
