import React from 'react';
import { RefreshControl, Text, View,ImageBackground } from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import {
  AnalyticsScreen,
  MetricGrid,
  MetricRow,
  Panel,
} from '../Components/AdminAnalytics';
import { Action, LoadMessage } from '../Components/WorkScreen';
import useWorkResource from '../Hooks/useWorkResource';
import { getTeamAttendanceToday, indiaDate } from '../Utils/managerDashboard';
import { personName } from '../Utils/workApi';

const timeZone = 'Asia/Kolkata';
const fullDate = new Intl.DateTimeFormat('en-IN', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone,
});
const shortDate = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  timeZone,
});
const clock = new Intl.DateTimeFormat('en-IN', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone,
});
const attendanceColors = {
  Present: 'bg-emerald-300/15 text-emerald-100',
  Absent: 'bg-rose-300/15 text-rose-100',
  'Half-Day': 'bg-amber-300/15 text-amber-100',
  'On Leave': 'bg-sky-300/15 text-sky-100',
  'Not recorded': 'bg-white/10 text-slate-200',
};
const taskStates = [
  { label: 'Pending', color: 'bg-amber-400' },
  { label: 'In Progress', color: 'bg-sky-400' },
  { label: 'Under Review', color: 'bg-violet-400' },
  { label: 'Revision Required', color: 'bg-orange-400' },
  { label: 'Completed', color: 'bg-emerald-400' },
  { label: 'Overdue', color: 'bg-rose-400' },
];

export default function ManagerDashboard() {
  const user = useSelector(state => state.user.user);
  const navigation = useNavigation();
  const today = indiaDate();
  const team = useWorkResource('/get-myteam');
  const attendance = useWorkResource(`/get-Empattendence?date=${today}`);
  const leave = useWorkResource('/get-All-teamleave');
  const teamTasks = useWorkResource('/api/tasks/get-team-tasks');
  const personalTasks = useWorkResource('/api/tasks/get-my-tasks');
  const resources = [team, attendance, leave, teamTasks, personalTasks];
  const refresh = () => resources.forEach(resource => resource.reload());

  const teamMembers = team.data?.teamMembers ?? [];
  const pendingLeave = (leave.data?.EmployeeLeave ?? []).filter(
    ({ status }) => status === 'Pending',
  );
  const assignedTasks = teamTasks.data?.tasks ?? [];
  const personal = personalTasks.data?.tasks ?? [];
  const attendanceReady = Boolean(team.data && attendance.data);
  const { rows, totals } = getTeamAttendanceToday(
    teamMembers,
    attendance.data?.empAttendence ?? [],
    user._id,
    today,
  );
  const overdue = assignedTasks.filter(
    task => task.isOverdue || task.status === 'Overdue',
  ).length;
  const statusTotals = taskStates.map(({ label, color }) => ({
    label,
    color,
    value: assignedTasks.filter(({ status }) => status === label).length,
  }));
  const openTasks = taskView => navigation.navigate('my-tasks', { taskView });

  const metrics = [
    {
      label: 'Team Members',
      value: team.data ? teamMembers.length : null,
      icon: 'users',
      accent: 'bg-cyan-400/20',
      onPress: () => navigation.navigate('team-member'),
    },
    {
      label: 'Present Today',
      value: attendanceReady ? `${totals.Present}/${teamMembers.length}` : null,
      icon: 'calendar-check',
      accent: 'bg-emerald-400/20',
      onPress: () => navigation.navigate('attendence'),
    },
    {
      label: 'Pending Leave',
      value: leave.data ? pendingLeave.length : null,
      icon: 'calendar-days',
      accent: 'bg-amber-400/20',
      onPress: () => navigation.navigate('leave'),
    },
    {
      label: 'My Tasks',
      value: personalTasks.data ? personal.length : null,
      icon: 'list-check',
      accent: 'bg-violet-400/20',
      onPress: () => openTasks('My Tasks'),
    },
  ];

  return (
     <ImageBackground
    source={require('../assets/ManagerMobile_1.jpg')}
    resizeMode="cover"
    style={{ flex: 1 }}
    className=''
  >
    <AnalyticsScreen
      contentTint=""
      refreshControl={
        <RefreshControl
          refreshing={resources.some(
            ({ loading, data }) => loading && Boolean(data),
          )}
          onRefresh={refresh}
          tintColor="#67e8f9"
        />
      }
    >
      <View className="gap-2 ">
        <Text className="text-sm font-medium text-sky-200">
          {fullDate.format(new Date())}
        </Text>
        <Text className="text-3xl font-semibold text-white">
          Welcome back,{' '}
          <Text className="text-cyan-200">{user.name || 'Manager'}</Text>
        </Text>
        <View className="mt-1 flex-row flex-wrap gap-2">
          <Action
            label="Team Tasks"
            primary
            onPress={() => openTasks('Team Tasks')}
          />
          <Action
            label="Apply Leave"
            onPress={() => navigation.navigate('apply-leave')}
          />
        </View>
      </View>

      <MetricGrid metrics={metrics} glass />
      {personalTasks.error && (
        <LoadMessage error={personalTasks.error} retry={personalTasks.reload} />
      )}

      <Panel
        title="Today's Team Attendance"
        icon="calendar-check"
        linkLabel="View attendance"
        onPress={() => navigation.navigate('attendence')}
        glass
      >
        {(attendance.error || team.error) && (
          <LoadMessage error={attendance.error || team.error} retry={refresh} />
        )}
        {attendanceReady ? (
          teamMembers.length ? (
            <>
              <View className="flex-row flex-wrap gap-2">
                {Object.entries(attendanceColors).map(([status, color]) => (
                  <Text
                    key={status}
                    className={`rounded-lg px-2 py-1 text-xs font-semibold ${color}`}
                  >
                    {status} {totals[status]}
                  </Text>
                ))}
              </View>
              {rows.slice(0, 5).map(({ employee, status, checkIn }) => (
                <View
                  key={employee._id}
                  className="flex-row items-center justify-between gap-2 border-t border-white/10 pt-2"
                >
                  <View className="min-w-0 flex-1">
                    <Text className="font-semibold text-white">
                      {personName(employee)}
                    </Text>
                    {checkIn && (
                      <Text className="mt-1 text-xs text-slate-300">
                        Checked in at {clock.format(new Date(checkIn))}
                      </Text>
                    )}
                  </View>
                  <Text
                    className={`rounded-lg px-2 py-1 text-xs font-medium ${attendanceColors[status]}`}
                  >
                    {status}
                  </Text>
                </View>
              ))}
              {rows.length > 5 && (
                <Text className="text-xs text-slate-300">
                  Showing 5 of {rows.length} team members.
                </Text>
              )}
            </>
          ) : (
            <LoadMessage empty="No team members assigned." />
          )
        ) : (
          <LoadMessage
            loading={
              !attendance.error &&
              !team.error &&
              (attendance.loading || team.loading)
            }
          />
        )}
      </Panel>

      <Panel
        title="Pending Leave Requests"
        icon="calendar-days"
        linkLabel="View requests"
        onPress={() => navigation.navigate('leave')}
        glass
      >
        {leave.error && (
          <LoadMessage error={leave.error} retry={leave.reload} />
        )}
        {pendingLeave.length ? (
          pendingLeave.slice(0, 4).map(request => (
            <View
              key={request._id}
              className="flex-row items-center justify-between gap-2 border-b border-white/10 pb-2"
            >
              <View className="min-w-0 flex-1">
                <Text className="font-semibold text-white">
                  {request.name || 'Employee'}
                </Text>
                <Text className="mt-1 text-sm text-slate-300">
                  {request.leaveType}
                  {request.startDate && request.endDate
                    ? ` ? ${shortDate.format(
                        new Date(request.startDate),
                      )} ? ${shortDate.format(new Date(request.endDate))}`
                    : ''}
                </Text>
              </View>
              <Text className="rounded-lg bg-amber-300/15 px-2 py-1 text-xs font-medium text-amber-100">
                Pending
              </Text>
            </View>
          ))
        ) : (
          <LoadMessage
            loading={!leave.error && leave.loading}
            empty={leave.data ? 'No pending leave requests.' : null}
          />
        )}
        {pendingLeave.length > 4 && (
          <Text className="text-xs text-slate-300">
            Showing 4 of {pendingLeave.length} pending requests.
          </Text>
        )}
      </Panel>

      <Panel
        title="Team Task Status"
        icon="chart-simple"
        linkLabel="View team tasks"
        onPress={() => openTasks('Team Tasks')}
        glass
      >
        {teamTasks.error && (
          <LoadMessage error={teamTasks.error} retry={teamTasks.reload} />
        )}
        {assignedTasks.length ? (
          <>
            <Text className="text-sm font-medium text-slate-200">
              {assignedTasks.length} total ? {overdue} overdue
            </Text>
            {statusTotals.map(status => (
              <MetricRow
                key={status.label}
                {...status}
                total={assignedTasks.length}
              />
            ))}
          </>
        ) : (
          <LoadMessage
            loading={!teamTasks.error && teamTasks.loading}
            empty={teamTasks.data ? 'No team tasks assigned yet.' : null}
          />
        )}
      </Panel>
    </AnalyticsScreen>
    </ImageBackground>
  );
}
