import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useSelector } from "react-redux";

// Authentication
import LoginHandler from "./Auth/Login.jsx";
import RegisterController from "./Auth/Register.jsx";

// Landing Pages
import HomeLandingPage from "./LandingPage/HomeLandingPage.jsx";
import FeaturesLandingPage from "./LandingPage/FeaturesPage.jsx";
import AboutUs from "./LandingPage/AboutUs.jsx";

// Dashboards
import AdminDashboard from "./Dashboard/AdminDashboard.jsx";
import EmployeeDashboard from "./Dashboard/EmployeeDashboard.jsx";
import ManagerDashboard from "./Dashboard/ManagerDashboard.jsx";

// Admin Pages
import AllEmployee from "./Admin/Employee/EmployeeProfileCard.jsx";
import AllManagerProfile from "./Admin/Manager/Managers_Profile.jsx";
import AllDepartment from "./Admin/Department/departmentCard.jsx";

import Report from "./Admin/Report.jsx";
import Notification from "./Admin/Notification.jsx";
import AdminProfile from "./Admin/Profile.jsx";

import AddEmployee from "./Admin/Employee/AddEmployee.jsx";
import AddManager from "./Admin/Manager/AddManager.jsx";
import ManagerProfile from "./Admin/Manager/Manager_Profile.jsx";

import AddNewDepartment from "./Admin/Department/AddDepartment.jsx";
import UpdateDepartment from "./Admin/Department/UpdateDepartment.jsx";
import EditeManagerDetails from "./Admin/Manager/EditeManagerDetails.jsx";
import DepartmentDetails from "./Admin/Department/DepartmentDetails.jsx";

import UpdateAdminProfile from "./Admin/UpdateProfile.jsx";
import EmployeeProfile from "./Admin/Employee/EmployeeProfile.jsx";
import ManagerLeaveComponent from "./Admin/LeaveRequests.jsx";
import ManagersAttendenceComponent from "./Admin/EmployeeAttendence.jsx";

// Manager Pages
import MyProfileComponent from "./Manager/MyProfile.jsx";
import TeamMembersComponent from "./Manager/TeamMemebers.jsx";
import AttendenceComponent from "./Manager/Attendence.jsx";
import LeaveComponent from "./Manager/TeamLeave.jsx";
import MyTaskComponent from "./Manager/MyTasks.jsx";
import NotificationComponent from "./Manager/Notification.jsx";
import UpdateProfile from "./Manager/UpdateProfile.jsx";
import TeamEmployeeProfile from "./Manager/EmployeeProfile.jsx";
import ApplyLeaveComponent from "./Manager/ApplyLeave.jsx";

// Employee Pages
import EmpProfile from "./Employee/MyProfile.jsx";
import EmpAttendence from "./Employee/Attendence.jsx";
import EmpApplyLeave from "./Employee/Leave.jsx";
import EmpSalary from "./Employee/Salary.jsx";
import EmpNotification from "./Employee/Notification.jsx";
import EditeEmpProfile from "./Employee/Editeprofile.jsx";
import EmployeeTasks from "./Employee/MyTasks.jsx";
import TaskDetailsScreen from "./Tasks/TaskDetailsScreen.jsx";
import AnnouncementsScreen from "./Announcements/AnnouncementsScreen.jsx";
import { UnreadNotificationsProvider } from "./Notifications/UnreadNotifications.jsx";

const Stack = createNativeStackNavigator();

const Body = () => {
  const { user } = useSelector((store) => store.user);

  return (
    <UnreadNotificationsProvider key={user?._id ?? user?.role} role={user?.role}>
    <NavigationContainer>

      <Stack.Navigator
        key={user?.role || "PUBLIC"}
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
              component={HomeLandingPage}
            />

            <Stack.Screen
              name="login"
              component={LoginHandler}
            />

            <Stack.Screen
              name="sign-up"
              component={RegisterController}
            />

            <Stack.Screen
              name="features"
              component={FeaturesLandingPage}
            />

            <Stack.Screen
              name="about-us"
              component={AboutUs}
            />

          </>
        )}

        {/* Admin Pages */}

        {user?.role === "ADMIN" && (
          <>

            <Stack.Screen
              name="Admin-dashboard"
              component={AdminDashboard}
            />

            <Stack.Screen
              name="all-employee"
              component={AllEmployee}
            />

            <Stack.Screen
              name="all-manager"
              component={AllManagerProfile}
            />

            <Stack.Screen
              name="all-department"
              component={AllDepartment}
            />

            <Stack.Screen
              name="report"
              component={Report}
            />

            <Stack.Screen
              name="admin-notification/tasks"
              component={Notification}
            />

            <Stack.Screen
              name="admin-profile"
              component={AdminProfile}
            />

            <Stack.Screen
              name="add-employee"
              component={AddEmployee}
            />

            <Stack.Screen
              name="add-manager"
              component={AddManager}
            />

            <Stack.Screen
              name="add-department"
              component={AddNewDepartment}
            />

            <Stack.Screen
              name="employee-profile"
              component={EmployeeProfile}
            />

            <Stack.Screen
              name="manager-profile"
              component={ManagerProfile}
            />

            <Stack.Screen
              name="update-dept"
              component={UpdateDepartment}
            />

            <Stack.Screen
              name="edite-manager"
              component={EditeManagerDetails}
            />

            <Stack.Screen
              name="dept-details"
              component={DepartmentDetails}
            />

            <Stack.Screen
              name="edite-profile"
              component={UpdateAdminProfile}
            />

            <Stack.Screen
              name="admin-notification/leave"
              component={ManagerLeaveComponent}
            />

            <Stack.Screen
              name="admin-notification/attendance"
              component={ManagersAttendenceComponent}
            />

          </>
        )}

        {/* Manager Pages */}

        {user?.role === "MANAGER" && (
          <>

            <Stack.Screen
              name="Manager-dashboard"
              component={ManagerDashboard}
            />

            <Stack.Screen
              name="my-profile"
              component={MyProfileComponent}
            />

            <Stack.Screen
              name="team-member"
              component={TeamMembersComponent}
            />

            <Stack.Screen
              name="attendence"
              component={AttendenceComponent}
            />

            <Stack.Screen
              name="leave"
              component={LeaveComponent}
            />

            <Stack.Screen
              name="my-tasks"
              component={MyTaskComponent}
            />

            <Stack.Screen
              name="notification"
              component={NotificationComponent}
            />

            <Stack.Screen
              name="edite-profile"
              component={UpdateProfile}
            />

            <Stack.Screen
              name="emp-profile"
              component={TeamEmployeeProfile}
            />

            <Stack.Screen
              name="apply-leave"
              component={ApplyLeaveComponent}
            />

          </>
        )}

        {/* Employee Pages */}

        {user?.role === "EMPLOYEE" && (
          <>

            <Stack.Screen
              name="Employee-dashboard"
              component={EmployeeDashboard}
            />

            <Stack.Screen
              name="my-profile"
              component={EmpProfile}
            />

            <Stack.Screen
              name="my-attendence"
              component={EmpAttendence}
            />

            <Stack.Screen
              name="apply-leave"
              component={EmpApplyLeave}
            />

            <Stack.Screen
              name="salary"
              component={EmpSalary}
            />

            <Stack.Screen
              name="notification"
              component={EmpNotification}
            />

            <Stack.Screen
              name="edite-profile"
              component={EditeEmpProfile}
            />

            <Stack.Screen
              name="my-tasks"
              component={EmployeeTasks}
            />

          </>
        )}

        {user && (
          <>
            <Stack.Screen name="task-details" component={TaskDetailsScreen} />
            <Stack.Screen name="announcements" component={AnnouncementsScreen} />
          </>
        )}
      </Stack.Navigator>

    </NavigationContainer>
    </UnreadNotificationsProvider>
  );
};

export default Body;
