import { ScreenScrollView, ScreenFlatList } from '../Components/ScreenScroll';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import WorkScreen, {
  Action,
  Field,
  LoadMessage,
  WorkCard,
  workStyles,
} from '../Components/WorkScreen';
import useWorkResource from '../Hooks/useWorkResource';
import { apiError, displayDate, workApi } from '../Utils/workApi';
import { useUnreadNotifications } from '../Notifications/UnreadNotifications';

const endpoint = '/api/announcements';

export default function AnnouncementsScreen() {
  const role = useSelector(state => state.user.user.role);
  const { refreshUnread } = useUnreadNotifications();
  const [view, setView] = useState(role === 'ADMIN' ? 'published' : 'received');
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const resource = useWorkResource(endpoint, 15000);
  const items = resource.data?.[view] ?? [];

  async function publish() {
    if (!title.trim() || !message.trim()) {
      setError('Enter a title and message.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const { data } = await workApi.post(endpoint, {
        title: title.trim(),
        message: message.trim(),
      });
      setNotice(
        `Announcement published to ${data.recipientCount} ${
          data.recipientCount === 1 ? 'recipient' : 'recipients'
        }.`,
      );
      setTitle('');
      setMessage('');
      setCreating(false);
      setView('published');
      resource.reload();
    } catch (failure) {
      setError(apiError(failure, 'Could not publish the announcement.'));
    } finally {
      setBusy(false);
    }
  }

  async function markRead(item) {
    setBusy(true);
    setError('');
    try {
      await workApi.patch(`${endpoint}/${item._id}/read`);
      resource.reload();
      refreshUnread();
    } catch (failure) {
      setError(apiError(failure, 'Could not mark the announcement as read.'));
    } finally {
      setBusy(false);
    }
  }

  const canPublish = role === 'ADMIN' || role === 'MANAGER';
  return (
    <WorkScreen>
      <View className="flex-1 px-4 pt-3">
        <View className="mb-3 flex-row flex-wrap items-center justify-between gap-2">
          <Text className="text-2xl font-bold text-white">Announcements</Text>
          {canPublish && !creating && (
            <Action
              label="Create announcement"
              primary
              onPress={() => {
                setError('');
                setNotice('');
                setCreating(true);
              }}
            />
          )}
        </View>
        {notice && (
          <Text accessibilityRole="alert" className="mb-3 text-emerald-200">
            {notice}
          </Text>
        )}
        {error && (
          <Text accessibilityRole="alert" className="mb-3 text-rose-200">
            {error}
          </Text>
        )}
        {creating ? (
          <ScreenScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={workStyles.formContent}
          >
            <WorkCard className="gap-4">
              <Text className="font-semibold text-white">
                {role === 'ADMIN'
                  ? 'To all Managers and Employees in your organization'
                  : 'To Employees assigned to your team'}
              </Text>
              <Field
                label="Title"
                value={title}
                onChangeText={setTitle}
                maxLength={120}
              />
              <Field
                label="Message"
                value={message}
                onChangeText={setMessage}
                maxLength={4000}
                multiline
              />
              <View className="flex-row flex-wrap gap-2">
                <Action
                  label="Cancel"
                  disabled={busy}
                  onPress={() => {
                    setCreating(false);
                    setError('');
                  }}
                />
                <Action
                  label={busy ? 'Publishing?' : 'Publish announcement'}
                  disabled={busy}
                  primary
                  onPress={publish}
                />
              </View>
            </WorkCard>
          </ScreenScrollView>
        ) : (
          <>
            {role === 'MANAGER' && (
              <View className="mb-3 flex-row gap-2">
                <Action
                  label="Received"
                  primary={view === 'received'}
                  onPress={() => setView('received')}
                />
                <Action
                  label="Published"
                  primary={view === 'published'}
                  onPress={() => setView('published')}
                />
              </View>
            )}
            <ScreenFlatList
              data={items}
              keyExtractor={item => item._id}
              refreshing={resource.loading}
              onRefresh={resource.reload}
              contentContainerStyle={workStyles.listContent}
              ListHeaderComponent={
                resource.error && items.length ? (
                  <LoadMessage error={resource.error} retry={resource.reload} />
                ) : null
              }
              ListEmptyComponent={
                <LoadMessage
                  loading={resource.loading}
                  error={resource.error}
                  retry={resource.reload}
                  empty={
                    view === 'published'
                      ? 'No announcements published yet.'
                      : 'No announcements received yet.'
                  }
                />
              }
              renderItem={({ item }) => (
                <WorkCard className="gap-2">
                  <View className="flex-row flex-wrap items-start justify-between gap-2">
                    <Text className="flex-1 text-base font-bold text-white">
                      {item.title}
                    </Text>
                    {view === 'received' && !item.isRead && (
                      <Text className="rounded-lg bg-cyan-300/15 px-2 py-1 text-xs text-cyan-100">
                        New
                      </Text>
                    )}
                  </View>
                  <Text className="text-sm text-slate-100">{item.message}</Text>
                  <Text className="text-xs text-slate-300">
                    {[
                      item.senderName,
                      item.audience === 'team'
                        ? 'Team'
                        : item.audience === 'organization'
                        ? 'Organization'
                        : '',
                      displayDate(item.createdAt),
                    ]
                      .filter(Boolean)
                      .join(' ? ')}
                  </Text>
                  {view === 'received' && !item.isRead && (
                    <View className="items-start">
                      <Action
                        label="Mark as read"
                        disabled={busy}
                        onPress={() => markRead(item)}
                      />
                    </View>
                  )}
                </WorkCard>
              )}
            />
          </>
        )}
      </View>
    </WorkScreen>
  );
}
