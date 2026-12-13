import React, { useState } from 'react';
import {
  FlatList,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import DateTimePicker from '../Components/CompatibleDateTimePicker';
import { FontAwesome6 } from '@react-native-vector-icons/fontawesome6';
import {
  AnalyticsScreen,
  MetricGrid,
  Panel,
} from '../Components/AdminAnalytics';
import { Action, LoadMessage } from '../Components/WorkScreen';
import useWorkResource from '../Hooks/useWorkResource';

const dayMs = 86_400_000;
const indiaOffset = 19_800_000;
const timeZone = 'Asia/Kolkata';
const monthLabel = new Intl.DateTimeFormat('en-IN', {
  month: 'short',
  year: '2-digit',
  timeZone,
});
const dayLabel = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  timeZone,
});
const colors = {
  Present: 'bg-emerald-400',
  Absent: 'bg-rose-400',
  'Half-Day': 'bg-amber-400',
  'On Leave': 'bg-sky-400',
  Pending: 'bg-amber-400',
  'In Progress': 'bg-sky-400',
  'Under Review': 'bg-violet-400',
  'Revision Required': 'bg-orange-400',
  Completed: 'bg-emerald-400',
  Overdue: 'bg-rose-400',
  Approved: 'bg-emerald-400',
  Rejected: 'bg-rose-400',
  Cancelled: 'bg-slate-400',
};

function defaultFilters() {
  const today = Date.now() + indiaOffset;
  return {
    from: new Date(today - 29 * dayMs).toISOString().slice(0, 10),
    to: new Date(today).toISOString().slice(0, 10),
    department: null,
  };
}

function localDate(value) {
  return new Date(`${value}T12:00:00`);
}

function inputDate(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

function reportPath({ from, to, department }) {
  const base = `/api/admin/report?from=${from}&to=${to}`;
  return department?.id
    ? `${base}&department=${encodeURIComponent(department.id)}`
    : base;
}

const pct = value => (value == null ? '?' : `${value}%`);
const sum = counts =>
  Object.values(counts).reduce((total, count) => total + count, 0);

function FilterDate({ label, value, onChange, min, max }) {
  const [open, setOpen] = useState(false);
  return (
    <View className="min-w-0 flex-1 gap-1.5">
      <Text className="text-sm font-medium text-slate-200">{label}</Text>
      <Action label={value} onPress={() => setOpen(true)} />
      {open && (
        <>
          <DateTimePicker
            value={localDate(value)}
            mode="date"
            themeVariant="dark"
            onFallbackClose={() => setOpen(false)}
            minimumDate={min ? localDate(min) : undefined}
            maximumDate={max ? localDate(max) : undefined}
            onChange={(event, selected) => {
              if (Platform.OS === 'android') setOpen(false);
              if (event.type !== 'dismissed' && selected)
                onChange(inputDate(selected));
            }}
          />
          {Platform.OS === 'ios' && (
            <Action label="Done" onPress={() => setOpen(false)} />
          )}
        </>
      )}
    </View>
  );
}

function DepartmentPicker({ value, options, onChange }) {
  const [open, setOpen] = useState(false);
  function select(department) {
    onChange(department);
    setOpen(false);
  }

  return (
    <View className="gap-1.5">
      <Text className="text-sm font-medium text-slate-200">Department</Text>
      <Action
        label={value?.name || 'All departments'}
        onPress={() => setOpen(true)}
      />
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <View className="flex-1 justify-center bg-black/65 px-5">
          <View
            accessibilityViewIsModal
            className="max-h-[70%] gap-3 rounded-2xl border border-sky-200/25 bg-slate-900 p-4"
          >
            <Text className="text-lg font-semibold text-white">
              Choose department
            </Text>
            <ScrollView contentContainerStyle={styles.options}>
              <Action
                label="All departments"
                primary={!value}
                onPress={() => select(null)}
              />
              {options.map(department => (
                <Action
                  key={department.id}
                  label={department.name}
                  primary={value?.id === department.id}
                  onPress={() => select(department)}
                />
              ))}
            </ScrollView>
            <Action label="Cancel" onPress={() => setOpen(false)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

function StatusBreakdown({ counts }) {
  const total = sum(counts);
  return (
    <View className="gap-3">
      <View className="h-2.5 flex-row overflow-hidden rounded-full bg-white/10">
        {total > 0 &&
          Object.entries(counts).map(([status, count]) => (
            <View
              key={status}
              className={colors[status]}
              style={{ width: `${(count / total) * 100}%` }}
            />
          ))}
      </View>
      {Object.entries(counts).map(([status, count]) => (
        <View
          key={status}
          className="flex-row items-center justify-between gap-2"
        >
          <View className="flex-row items-center gap-2">
            <View className={`size-2 rounded-full ${colors[status]}`} />
            <Text className="text-sm text-slate-200">{status}</Text>
          </View>
          <Text className="font-semibold text-white">{count}</Text>
        </View>
      ))}
    </View>
  );
}

function AttendanceTrend({ buckets, interval }) {
  const [detail, setDetail] = useState(null);
  if (!buckets.length)
    return (
      <Text className="text-sm text-slate-300">
        No attendance records for these filters.
      </Text>
    );
  const peak = Math.max(
    1,
    buckets.reduce((highest, { counts }) => Math.max(highest, sum(counts)), 0),
  );
  const formatter = interval === 'month' ? monthLabel : dayLabel;
  const label =
    interval === 'month' ? 'Monthly' : interval === 'week' ? 'Weekly' : 'Daily';

  return (
    <View className="gap-2">
      <Text className="text-xs text-slate-300">
        {label} recorded employee-days
      </Text>
      <View className="flex-row gap-2">
        <View className="h-24 justify-between">
          <Text className="text-xs text-slate-300">{peak}</Text>
          <Text className="text-xs text-slate-300">0</Text>
        </View>
        <FlatList
          horizontal
          data={buckets}
          keyExtractor={({ date }) => date}
          contentContainerStyle={styles.trend}
          renderItem={({ item: { date, counts } }) => {
            const labelDate = formatter.format(
              new Date(`${date}T00:00:00+05:30`),
            );
            const text = `${labelDate}: ${Object.entries(counts)
              .map(([status, count]) => `${status} ${count}`)
              .join(', ')}`;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={text}
                onPress={() => setDetail(text)}
                className="min-w-[44px] items-center gap-1"
              >
                <View className="h-24 w-8 justify-end border-b border-white/25 bg-white/5">
                  <View
                    className="flex-col-reverse overflow-hidden rounded-t"
                    style={{ height: `${(sum(counts) / peak) * 100}%` }}
                  >
                    {Object.entries(counts)
                      .filter(([, count]) => count > 0)
                      .map(([status, count]) => (
                        <View
                          key={status}
                          className={colors[status]}
                          style={{ flex: count }}
                        />
                      ))}
                  </View>
                </View>
                <Text className="text-[10px] text-slate-300">{labelDate}</Text>
              </Pressable>
            );
          }}
        />
      </View>
      {detail && (
        <Text
          accessibilityLiveRegion="polite"
          className="text-xs text-cyan-100"
        >
          {detail}
        </Text>
      )}
    </View>
  );
}

function DepartmentComparison({ rows }) {
  if (!rows.length)
    return (
      <Text className="text-sm text-slate-300">
        No department data for these filters.
      </Text>
    );
  return (
    <ScrollView horizontal contentContainerStyle={styles.tableScroll}>
      <View className="min-w-[315px] flex-1">
        <View className="flex-row items-center gap-2 border-b border-white/15 pb-2">
          <Text className="min-w-[95px] flex-1 text-xs text-slate-300">
            Department
          </Text>
          <Text className="w-16 text-right text-xs text-slate-300">
            Employees
          </Text>
          <Text className="w-[70px] text-right text-xs text-slate-300">
            Attendance
          </Text>
          <Text className="w-14 text-right text-xs text-slate-300">
            Overdue
          </Text>
        </View>
        {rows.map(row => (
          <View
            key={row.id}
            className="flex-row items-center gap-2 border-b border-white/10 py-3"
          >
            <Text className="min-w-[95px] flex-1 text-sm font-medium text-white">
              {row.name}
            </Text>
            <Text className="w-16 text-right text-sm text-white">
              {row.employees}
            </Text>
            <Text className="w-[70px] text-right text-sm text-white">
              {pct(row.attendanceRate)}
            </Text>
            <Text
              className={`w-14 text-right text-sm ${
                row.overdue ? 'text-rose-200' : 'text-white'
              }`}
            >
              {row.overdue}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

export default function Report({ navigation }) {
  const [draft, setDraft] = useState(defaultFilters);
  const [path, setPath] = useState(() => reportPath(draft));
  const report = useWorkResource(path);
  const data = report.data;
  const metrics = data
    ? [
        {
          label: 'Attendance rate',
          value: pct(data.summary.attendanceRate),
          icon: 'chart-simple',
          accent: 'bg-cyan-300/20',
        },
        {
          label: 'Pending leave',
          value: data.summary.leave.Pending,
          icon: 'calendar-days',
          accent: 'bg-amber-300/20',
        },
        {
          label: 'Completed tasks',
          value: data.summary.tasks.Completed,
          icon: 'circle-check',
          accent: 'bg-emerald-300/20',
        },
        {
          label: 'Overdue tasks',
          value: data.summary.overdue,
          icon: 'circle-exclamation',
          accent: 'bg-rose-300/20',
        },
      ]
    : [];

  function applyFilters() {
    const next = reportPath(draft);
    if (next === path) report.reload();
    else setPath(next);
  }

  return (
    <AnalyticsScreen
      refreshControl={
        <RefreshControl
          refreshing={Boolean(data) && report.loading}
          onRefresh={report.reload}
          tintColor="#67e8f9"
        />
      }
    >
      <View className="gap-1">
        <Text className="text-3xl font-semibold text-white">Reports</Text>
        <Text className="text-sm text-slate-200">
          Attendance, tasks and leave across your organization.
        </Text>
      </View>

      <Panel title="Filters">
        <View className="flex-row gap-3">
          <FilterDate
            label="From"
            value={draft.from}
            max={draft.to}
            onChange={from => setDraft(previous => ({ ...previous, from }))}
          />
          <FilterDate
            label="To"
            value={draft.to}
            min={draft.from}
            onChange={to => setDraft(previous => ({ ...previous, to }))}
          />
        </View>
        <DepartmentPicker
          value={draft.department}
          options={data?.departments ?? []}
          onChange={department =>
            setDraft(previous => ({ ...previous, department }))
          }
        />
        <Action
          label="Apply filters"
          primary
          disabled={report.loading}
          onPress={applyFilters}
        />
      </Panel>

      <LoadMessage
        loading={!data && report.loading}
        error={report.error}
        retry={report.reload}
      />
      {data && (
        <>
          <MetricGrid metrics={metrics} />
          <Panel
            title="Attendance"
            description="Attendance rate excludes leave and counts a half day as 0.5."
          >
            <AttendanceTrend
              key={path}
              buckets={data.attendanceTrend}
              interval={data.interval}
            />
            <StatusBreakdown counts={data.summary.attendance} />
          </Panel>

          <Panel
            title="Task Status"
            description="Current status of tasks due in this period."
          >
            <StatusBreakdown counts={data.summary.tasks} />
          </Panel>

          <Panel
            title="Leave Requests"
            description="Requests submitted in this period."
          >
            <StatusBreakdown counts={data.summary.leave} />
          </Panel>

          <Panel
            title="Department Comparison"
            description="Current employee headcount and results for the selected dates."
          >
            <DepartmentComparison rows={data.departmentRows} />
          </Panel>

          <Panel
            title="Overdue Tasks"
            description={
              data.summary.overdue > 5
                ? 'Showing the 5 oldest overdue tasks.'
                : undefined
            }
          >
            {data.overdueTasks.length ? (
              data.overdueTasks.map(task => (
                <Pressable
                  key={task._id}
                  accessibilityRole="button"
                  className="flex-row items-start justify-between gap-3 border-b border-white/10 pb-2"
                  onPress={() =>
                    navigation.navigate('task-details', { taskId: task._id })
                  }
                >
                  <View className="min-w-0 flex-1">
                    <Text className="font-semibold text-white">
                      {task.title}
                    </Text>
                    <Text className="mt-1 text-xs text-slate-300">
                      {task.assignee || 'Assignee unavailable'} ? Due{' '}
                      {dayLabel.format(new Date(task.dueDate))}
                    </Text>
                  </View>
                  <FontAwesome6
                    name="arrow-up-right-from-square"
                    size={13}
                    color="#a5f3fc"
                    iconStyle="solid"
                  />
                </Pressable>
              ))
            ) : (
              <Text className="text-sm text-slate-300">
                No overdue tasks in this period.
              </Text>
            )}
          </Panel>
        </>
      )}
    </AnalyticsScreen>
  );
}

const styles = StyleSheet.create({
  options: { gap: 8 },
  trend: { gap: 5, paddingRight: 4 },
  tableScroll: { minWidth: '100%' },
});
