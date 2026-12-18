import SessionGate from "./Auth/SessionGate";
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useSelector } from "react-redux";

import { UnreadNotificationsProvider } from "./Notifications/UnreadNotifications.jsx";

// Authentication
const getLoginHandler = () => require("./Auth/Login.jsx").default;
const getRegisterController = () => require("./Auth/Register.jsx").default;

// Landing Pages
const getHomeLandingPage = () => require("./LandingPage/HomeLandingPage.jsx").default;
const getFeaturesLandingPage = () => require("./LandingPage/FeaturesPage.jsx").default;
const getAboutUs = () => require("./LandingPage/AboutUs.jsx").default;

// Dashboards
const getAdminDashboard = () => require("./Dashboard/AdminDashboard.jsx").default;
const getEmployeeDashboard = () => require("./Dashboard/EmployeeDashboard.jsx").default;
const getManagerDashboard = () => require("./Dashboard/ManagerDashboard.jsx").default;

// Admin Pages
const getAllEmployee = () => require("./Admin/Employee/EmployeeProfileCard.jsx").default;
const getAllManagerProfile = () => require("./Admin/Manager/Managers_Profile.jsx").default;
const getAllDepartment = () => require("./Admin/Department/departmentCard.jsx").default;

const getReport = () => require("./Admin/Report.jsx").default;
const getNotification = () => require("./Admin/Notification.jsx").default;
const getAdminProfile = () => require("./Admin/Profile.jsx").default;

const getAddEmployee = () => require("./Admin/Employee/AddEmployee.jsx").default;
const getAddManager = () => require("./Admin/Manager/AddManager.jsx").default;
const getManagerProfile = () => require("./Admin/Manager/Manager_Profile.jsx").default;

const getAddNewDepartment = () => require("./Admin/Department/AddDepartment.jsx").default;
const getUpdateDepartment = () => require("./Admin/Department/UpdateDepartment.jsx").default;
const getEditeManagerDetails = () => require("./Admin/Manager/EditeManagerDetails.jsx").default;
const getDepartmentDetails = () => require("./Admin/Department/DepartmentDetails.jsx").default;

const getUpdateAdminProfile = () => require("./Admin/UpdateProfile.jsx").default;
const getEmployeeProfile = () => require("./Admin/Employee/EmployeeProfile.jsx").default;
const getManagerLeaveComponent = () => require("./Admin/LeaveRequests.jsx").default;
const getManagersAttendenceComponent = () => require("./Admin/EmployeeAttendence.jsx").default;

// Manager Pages
const getMyProfileComponent = () => require("./Manager/MyProfile.jsx").default;
const getTeamMembersComponent = () => require("./Manager/TeamMemebers.jsx").default;
const getAttendenceComponent = () => require("./Manager/Attendence.jsx").default;
const getLeaveComponent = () => require("./Manager/TeamLeave.jsx").default;
const getMyTaskComponent = () => require("./Manager/MyTasks.jsx").default;
const getNotificationComponent = () => require("./Manager/Notification.jsx").default;
const getUpdateProfile = () => require("./Manager/UpdateProfile.jsx").default;
const getTeamEmployeeProfile = () => require("./Manager/EmployeeProfile.jsx").default;
const getApplyLeaveComponent = () => require("./Manager/ApplyLeave.jsx").default;

// Employee Pages
const getEmpProfile = () => require("./Employee/MyProfile.jsx").default;
const getEmpAttendence = () => require("./Employee/Attendence.jsx").default;
const getEmpApplyLeave = () => require("./Employee/Leave.jsx").default;
const getEmpSalary = () => require("./Employee/Salary.jsx").default;
const getEmpNotification = () => require("./Employee/Notification.jsx").default;
const getEditeEmpProfile = () => require("./Employee/Editeprofile.jsx").default;
const getEmployeeTasks = () => require("./Employee/MyTasks.jsx").default;
const getTaskDetailsScreen = () => require("./Tasks/TaskDetailsScreen.jsx").default;
const getAnnouncementsScreen = () => require("./Announcements/AnnouncementsScreen.jsx").default;

const Stack = createNativeStackNavigator();

const Body = () => {
  const { user, mode } = useSelector((store) => store.user);

  return (
    <SessionGate key={user?._id || "public"}>
      <UnreadNotificationsProvider key={mode} role={mode === "WORK" ? user?.role : null}>
        <AppNavigator />
      </UnreadNotificationsProvider>
    </SessionGate>
  );
};

const AppNavigator = () => {
  const { user, mode, revision } = useSelector(store => store.user);
  return (
    <NavigationContainer>

      <Stack.Navigator
        key={user?.role || "PUBLIC"}
        initialRouteName={!user && revision ? "login" : undefined}
        screenOptions={{
          headerShown: false,
          animation: "none",
          contentStyle: {
            backgroundColor: "#020617",
          },
        }}
      >

        {/* Public Pages */}

        {!user && (
          <>

            <Stack.Screen
              name="home"
              getComponent={getHomeLandingPage}
            />

            <Stack.Screen
              name="login"
              getComponent={getLoginHandler}
            />

            <Stack.Screen
              name="sign-up"
              getComponent={getRegisterController}
            />

            <Stack.Screen
              name="features"
              getComponent={getFeaturesLandingPage}
            />

            <Stack.Screen
              name="about-us"
              getComponent={getAboutUs}
            />

          </>
        )}

        {/* Admin Pages */}

        {user?.role === "ADMIN" && (
          <>

            <Stack.Screen
              name="Admin-dashboard"
              getComponent={getAdminDashboard}
            />

            <Stack.Screen
              name="all-employee"
              getComponent={getAllEmployee}
            />

            <Stack.Screen
              name="all-manager"
              getComponent={getAllManagerProfile}
            />

            <Stack.Screen
              name="all-department"
              getComponent={getAllDepartment}
            />

            <Stack.Screen
              name="report"
              getComponent={getReport}
            />

            <Stack.Screen
              name="admin-notification/tasks"
              getComponent={getNotification}
            />

            <Stack.Screen
              name="admin-profile"
              getComponent={getAdminProfile}
            />

            <Stack.Screen
              name="add-employee"
              getComponent={getAddEmployee}
            />

            <Stack.Screen
              name="add-manager"
              getComponent={getAddManager}
            />

            <Stack.Screen
              name="add-department"
              getComponent={getAddNewDepartment}
            />

            <Stack.Screen
              name="employee-profile"
              getComponent={getEmployeeProfile}
            />

            <Stack.Screen
              name="manager-profile"
              getComponent={getManagerProfile}
            />

            <Stack.Screen
              name="update-dept"
              getComponent={getUpdateDepartment}
            />

            <Stack.Screen
              name="edite-manager"
              getComponent={getEditeManagerDetails}
            />

            <Stack.Screen
              name="dept-details"
              getComponent={getDepartmentDetails}
            />

            <Stack.Screen
              name="edite-profile"
              getComponent={getUpdateAdminProfile}
            />

            <Stack.Screen
              name="admin-notification/leave"
              getComponent={getManagerLeaveComponent}
            />

            <Stack.Screen
              name="admin-notification/attendance"
              getComponent={getManagersAttendenceComponent}
            />

          </>
        )}

        {mode === "LEAVE" && user && (
          <>
            <Stack.Screen name="apply-leave" getComponent={user.role === "MANAGER" ? getApplyLeaveComponent : getEmpApplyLeave} />
            <Stack.Screen name="my-profile" getComponent={user.role === "MANAGER" ? getMyProfileComponent : getEmpProfile} />
            <Stack.Screen name="edite-profile" getComponent={user.role === "MANAGER" ? getUpdateProfile : getEditeEmpProfile} />
          </>
        )}

        {/* Manager Pages */}

        {user?.role === "MANAGER" && mode === "WORK" && (
          <>

            <Stack.Screen
              name="Manager-dashboard"
              getComponent={getManagerDashboard}
            />

            <Stack.Screen
              name="my-profile"
              getComponent={getMyProfileComponent}
            />

            <Stack.Screen
              name="team-member"
              getComponent={getTeamMembersComponent}
            />

            <Stack.Screen
              name="attendence"
              getComponent={getAttendenceComponent}
            />

            <Stack.Screen
              name="leave"
              getComponent={getLeaveComponent}
            />

            <Stack.Screen
              name="my-tasks"
              getComponent={getMyTaskComponent}
            />

            <Stack.Screen
              name="notification"
              getComponent={getNotificationComponent}
            />

            <Stack.Screen
              name="edite-profile"
              getComponent={getUpdateProfile}
            />

            <Stack.Screen
              name="emp-profile"
              getComponent={getTeamEmployeeProfile}
            />

            <Stack.Screen
              name="apply-leave"
              getComponent={getApplyLeaveComponent}
            />

          </>
        )}

        {/* Employee Pages */}

        {user?.role === "EMPLOYEE" && mode === "WORK" && (
          <>

            <Stack.Screen
              name="Employee-dashboard"
              getComponent={getEmployeeDashboard}
            />

            <Stack.Screen
              name="my-profile"
              getComponent={getEmpProfile}
            />

            <Stack.Screen
              name="my-attendence"
              getComponent={getEmpAttendence}
            />

            <Stack.Screen
              name="apply-leave"
              getComponent={getEmpApplyLeave}
            />

            <Stack.Screen
              name="salary"
              getComponent={getEmpSalary}
            />

            <Stack.Screen
              name="notification"
              getComponent={getEmpNotification}
            />

            <Stack.Screen
              name="edite-profile"
              getComponent={getEditeEmpProfile}
            />

            <Stack.Screen
              name="my-tasks"
              getComponent={getEmployeeTasks}
            />

          </>
        )}

        {user && mode === "WORK" && (
          <>
            <Stack.Screen name="task-details" getComponent={getTaskDetailsScreen} />
            <Stack.Screen name="announcements" getComponent={getAnnouncementsScreen} />
          </>
        )}
      </Stack.Navigator>

    </NavigationContainer>
  );
};

export default Body;
