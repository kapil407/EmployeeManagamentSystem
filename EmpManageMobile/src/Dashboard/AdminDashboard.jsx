import React, { useEffect } from "react";
import { RefreshControl, Text, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { FontAwesome6 } from "@react-native-vector-icons/fontawesome6";
import { AnalyticsScreen, MetricGrid, MetricRow, Panel } from "../Components/AdminAnalytics";
import { Action, LoadMessage } from "../Components/WorkScreen";
import useWorkResource from "../Hooks/useWorkResource";
import { setDepartment } from "../redux/DepartmentSlice";
import { setEmployee } from "../redux/EmployeeSlice";
import { setManager } from "../redux/ManagerSlice";
import { personName } from "../Utils/workApi";

const attendanceRoute = "admin-notification/attendance";
const leaveRoute = "admin-notification/leave";
const timeZone = "Asia/Kolkata";
const dayKey = new Intl.DateTimeFormat("en-IN", { timeZone });
const fullDate = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone });
const shortDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone });
const hourLabel = new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone });
const statusRows = [
  { label: "Present", values: ["Present", "In-Progress"], color: "bg-emerald-400" },
  { label: "Absent", values: ["Absent"], color: "bg-rose-400" },
  { label: "Half day", values: ["Half-Day"], color: "bg-amber-400" },
  { label: "On leave", values: ["On Leave"], color: "bg-sky-400" },
];

export default function AdminDashboard() {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.user);
  const employeeResource = useWorkResource("/get-all-employee");
  const managerResource = useWorkResource("/get-all-manager");
  const departmentResource = useWorkResource("/get-all-department");
  const attendance = useWorkResource("/get-Allemployee-attendence");
  const leave = useWorkResource("/get-emp-leave");

  // Keep the same staff and department data available to the Admin forms.
  const employeeData = employeeResource.data?.AllProfile;
  const managerData = managerResource.data?.AllProfile;
  const departmentData = departmentResource.data?.getAllDepartment;
  useEffect(() => {
    if (employeeData) dispatch(setEmployee(employeeData));
  }, [dispatch, employeeData]);
  useEffect(() => {
    if (managerData) dispatch(setManager(managerData));
  }, [dispatch, managerData]);
  useEffect(() => {
    if (departmentData) dispatch(setDepartment(departmentData));
  }, [dispatch, departmentData]);

  const employees = employeeData ?? [];
  const managers = managerData ?? [];
  const departments = departmentData ?? [];
  const pendingLeave = leave.data?.leaveRequests ?? [];
  const now = new Date();
  const hour = Number(hourLabel.format(now));
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const today = dayKey.format(now);

  const employeeIds = new Set(employees.map(({ _id }) => _id));
  const todayByEmployee = new Map();
  for (const entry of attendance.data?.managersAttendence ?? []) {
    const id = entry.employee?._id;
    if (!employeeIds.has(id) || !entry.date || dayKey.format(new Date(entry.date)) !== today) continue;
    const previous = todayByEmployee.get(id);
    if (!previous || new Date(entry.date) > new Date(previous.date)) todayByEmployee.set(id, entry);
  }
  const todayAttendance = [...todayByEmployee.values()];
  const inactive = employees.filter(({ status }) => status === "INACTIVE").length;
  const departmentCounts = new Map();
  for (const employee of employees) {
    const key = employee.department?._id ?? employee.department ?? employee.departmentName;
    departmentCounts.set(key, (departmentCounts.get(key) ?? 0) + 1);
  }
  const topDepartments = departments.map((department) => ({
    ...department,
    count: (departmentCounts.get(department._id) ?? 0) + (departmentCounts.get(department.departmentName) ?? 0),
  })).sort((first, second) => second.count - first.count).slice(0, 5);
  const recentLeave = [...pendingLeave].sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt)).slice(0, 4);
  const recentActivity = [...employees, ...managers].filter(({ createdAt }) => createdAt)
    .sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt)).slice(0, 3);

  const metrics = [
    { label: "Employees", value: employeeData?.length, icon: "users", accent: "bg-cyan-400/20", route: "all-employee" },
    { label: "Managers", value: managerData?.length, icon: "briefcase", accent: "bg-indigo-400/20", route: "all-manager" },
    { label: "Departments", value: departmentData?.length, icon: "building", accent: "bg-teal-400/20", route: "all-department" },
    { label: "Pending leave", value: leave.data?.leaveRequests?.length, icon: "calendar-days", accent: "bg-amber-400/20", route: leaveRoute },
  ].map(({ route, ...metric }) => ({ ...metric, onPress: () => navigation.navigate(route) }));

  const resources = [employeeResource, managerResource, departmentResource, attendance, leave];
  const reload = () => resources.forEach((resource) => resource.reload());
  const overviewError = employeeResource.error || managerResource.error || departmentResource.error;

  return (
    <AnalyticsScreen refreshControl={<RefreshControl refreshing={resources.some(({ loading, data }) => loading && Boolean(data))} onRefresh={reload} tintColor="#67e8f9" />}>
      <View className="gap-2">
        <View className="flex-row items-center gap-2">
          <FontAwesome6 name="calendar-days" size={13} color="#bae6fd" iconStyle="solid" />
          <Text className="text-sm font-medium text-sky-200">{fullDate.format(now)}</Text>
        </View>
        <Text className="text-3xl font-semibold text-white">
          {greeting}, <Text className="text-cyan-200">{user?.name || "Admin"}</Text>
        </Text>
        <View className="mt-1 items-start">
          <Action label="View reports" onPress={() => navigation.navigate("report")} />
        </View>
      </View>

      <MetricGrid metrics={metrics} />
      {overviewError && <LoadMessage error={overviewError} retry={reload} />}

      <Panel title="Today's Attendance" icon="chart-simple" linkLabel="View attendance" onPress={() => navigation.navigate(attendanceRoute)}>
        {todayAttendance.length ? statusRows.map(({ label, values, color }) => (
          <MetricRow key={label} label={label} total={todayAttendance.length} color={color}
            value={todayAttendance.filter(({ status }) => values.includes(status)).length} />
        )) : <LoadMessage loading={attendance.loading || employeeResource.loading} error={attendance.error || employeeResource.error}
          retry={reload} empty="No attendance recorded today." />}
      </Panel>

      <Panel title="Departments" icon="building" linkLabel="View all" onPress={() => navigation.navigate("all-department")}>
        {topDepartments.length ? topDepartments.map((department) => (
          <MetricRow key={department._id} label={department.departmentName} value={department.count} total={employees.length} color="bg-cyan-400" />
        )) : <LoadMessage loading={departmentResource.loading} error={departmentResource.error}
          retry={departmentResource.reload} empty="No departments yet." />}
      </Panel>

      <Panel title="Recent Pending Leave" icon="calendar-days" linkLabel="View all" onPress={() => navigation.navigate(leaveRoute)}>
        {recentLeave.length ? recentLeave.map((request) => (
          <View key={request._id} className="flex-row items-center justify-between gap-2 border-b border-white/10 pb-2 last:border-b-0">
            <View className="min-w-0 flex-1">
              <Text className="font-semibold text-white">{request.name || "Employee"}</Text>
              <Text className="mt-1 text-xs text-slate-300">
                {request.leaveType}{request.startDate && ` ? ${shortDate.format(new Date(request.startDate))}`}
              </Text>
            </View>
            <Text className="rounded-full bg-amber-300/10 px-2 py-1 text-xs text-amber-200">{request.status}</Text>
          </View>
        )) : <LoadMessage loading={leave.loading} error={leave.error} retry={leave.reload} empty="No pending leave requests." />}
      </Panel>

      <Panel title="Employee Status" icon="user-check" linkLabel="View employees" onPress={() => navigation.navigate("all-employee")}>
        {employeeData ? <>
          <MetricRow label="Active" value={employees.length - inactive} total={employees.length} color="bg-emerald-400" />
          <MetricRow label="Inactive" value={inactive} total={employees.length} color="bg-slate-400" />
        </> : <LoadMessage loading={employeeResource.loading} error={employeeResource.error} retry={employeeResource.reload} />}
      </Panel>

      <Panel title="Recent Activity" icon="clock-rotate-left">
        {recentActivity.length ? recentActivity.map((person) => (
          <View key={person._id} className="flex-row items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
            <View className="size-2 rounded-full bg-cyan-300" />
            <View className="min-w-0 flex-1">
              <Text className="font-semibold text-white">{personName(person)}</Text>
              <Text className="text-xs text-slate-300">{person.role === "MANAGER" ? "Manager added" : "Employee added"}</Text>
            </View>
            <Text className="text-xs text-slate-300">{shortDate.format(new Date(person.createdAt))}</Text>
          </View>
        )) : <LoadMessage loading={employeeResource.loading || managerResource.loading} error={employeeResource.error || managerResource.error}
          retry={reload} empty="No recent activity yet." />}
      </Panel>
    </AnalyticsScreen>
  );
}
