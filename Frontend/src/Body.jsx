import SessionGate from "./Auth/SessionGate.jsx";
import { Routes, Route } from "react-router-dom";
import LoginHandler from "./Auth/Login.jsx";
import RegisterController from "./Auth/Register.jsx";
import Homepage from "./Home/HomePage.jsx";
import AdminDashboard from "./Dashboard/AdminDashboard.jsx";
import EmployeeDashboard from "./Dashboard/EmployeeDashboard.jsx";
import ManagerDashboard from "./Dashboard/ManagerDashboard.jsx";
import HomeLandingPage from "./LandingPages/HomeLandingPage.jsx";
import AllEmployee from './Admin/Employee/EmployeeProfileCard.jsx'
import AllManagerProfile from './Admin/OperationOnManager/Managers_Profile.jsx'
import AllDepartment from "./Admin/Department/departmentCard.jsx";
import Report from "./Admin/Report.jsx";
import AnnouncementsPage from "./Announcements/AnnouncementsPage.jsx";
import Notification from "./Admin/Notification.jsx";

import AdminProfile from "./Admin/Profile.jsx";
import { useSelector } from "react-redux";
import AddEmployee from "./Admin/Employee/AddEmployee.jsx";

import AddManager from "./Admin/OperationOnManager/AddManager.jsx";
import ManagerProfile from "./Admin/OperationOnManager/Manager_Profile.jsx";
import AddNewDepartment from "./Admin/Department/AddDepartment.jsx";
import UpdateDepartment from "./Admin/Department/UpdateDepartment.jsx";
import EditeManagerDetails from "./Admin/OperationOnManager/EditeManagerDetails.jsx";
import DepartmentDetails from "./Admin/Department/DepartmentDetails.jsx";
import MyProfileComponent from "./Manager/MyProfile.jsx";
import TeamMembersComponent from "./Manager/TeamMemebers.jsx";
import AttendenceComponent from "./Manager/Attendence.jsx";
import LeaveComponent  from './Manager/TeamLeave.jsx'
import MyTaskComponent from "./Manager/MyTasks.jsx";
import NotificationComponent from "./Manager/Notification.jsx";
import NotificationsLayout from "./Manager/NotificationsLayout.jsx";
import UpdateProfile from "./Manager/UpdateProfile.jsx";
import UpdateAdminProfile from "./Admin/UpdateProfile.jsx";
import EmployeeProfile from "./Admin/Employee/EmployeeProfile.jsx";
import EmpProfile from "./Employee/MyProfile.jsx";
import EmpAttendence from "./Employee/Attendence.jsx";
import EmpApplyLeave from "./Employee/Leave.jsx";
import EmpSalary from "./Employee/Salary.jsx";
import EmpNotification from "./Employee/Notification.jsx";
import EmployeeNotificationsLayout from "./Employee/NotificationsLayout.jsx";
import EditeEmpProfile from "./Employee/Editeprofile.jsx";
// import UpdateEmpEmail from "./Employee/ChangeEmail.jsx";
// import UpdateEmpPassword from "./Employee/UpdatePassword.jsx";
import EmployeeTasks from "./Employee/MyTasks.jsx";
import TeamEmployeeProfile from "./Manager/EmployeeProfile.jsx";
import ApplyLeaveComponent from "./Manager/ApplyLeave.jsx";
import ManagerLeaveComponent from "./Admin/LeaveRequests.jsx";

import ManagersAttendenceComponent from "./Admin/EmployeeAttendence.jsx";



const Body = () => {
  const { user } = useSelector((store) => store.user);

  return (
    <Routes>
      {/* Public pages */}
      <Route path="/login" element={<LoginHandler />} />
      <Route path="/sign-up" element={<RegisterController />} />
       
      {!user && (
        <>
          <Route path="/" element={<HomeLandingPage />} />
        
        </>
      )}

      {/* Logged-in pages */}
      {user && (
        <Route path="/" element={<Homepage />}>
          {/* Dashboard */}
          {user.role === "ADMIN" && (
            <Route index element={<AdminDashboard />} />
          )}

          {
            user.role=="EMPLOYEE" &&(
             <Route element={<SessionGate key={user._id}><EmployeeNotificationsLayout /></SessionGate>}>
             <Route index element={<EmployeeDashboard />} />
             <Route path="/my-profile" element={<EmpProfile/>}/>
             <Route path="/my-attendence" element={<EmpAttendence/>}/>
             <Route path="/apply-leave" element={<EmpApplyLeave/>}/>
             <Route path="/salary" element={<EmpSalary/>}/>
             <Route path="/notification" element={<EmpNotification/>}/>
             <Route path="/notification/announcements" element={<AnnouncementsPage key={user._id} />} />
             <Route path="/edite-profile" element={<EditeEmpProfile/>}/>
             {/* <Route path="/Update-email" element={<UpdateEmpEmail/>}/>
             <Route path="/change-password" element={<UpdateEmpPassword/>}/> */}
             <Route path="/my-tasks" element={<EmployeeTasks/>}/>
             </Route>
            )
          }
          {
            user.role==="MANAGER" && (
              <Route element={<SessionGate key={user._id}><NotificationsLayout /></SessionGate>}>
              <Route index element={<ManagerDashboard />} />
             
              <Route path="/my-profile" element={<MyProfileComponent/>}/>
              <Route path="team-member" element={<TeamMembersComponent/>}/>
              <Route path="attendence" element={<AttendenceComponent/>}/>
              <Route path="leave" element={<LeaveComponent/>}/>
              <Route path="my-tasks" element={<MyTaskComponent/>}/>
              <Route path="notification" element={<NotificationComponent/>}/>
              <Route path="notification/announcements" element={<AnnouncementsPage key={user._id} />} />
              <Route path="edite-profile" element={<UpdateProfile/>}/>
              <Route path="/emp-profile/:id" element={<TeamEmployeeProfile/>}/>
              <Route path="/apply-leave" element={<ApplyLeaveComponent/>}/>
              </Route>
            )
          }

          {/* Admin operations */}
          {user.role === "ADMIN" && (
            <>
              <Route path="/employee-profile/:id" element={<EmployeeProfile/>}/>
              <Route path="all-employee" element={<AllEmployee />} />
               
              <Route path="all-manager" element={<AllManagerProfile />} />
              <Route path="all-department" element={<AllDepartment />} />
              <Route path="report" element={<Report />} />
              <Route path="admin-notification/tasks" element={<Notification />} />
              <Route path="admin-notification/announcements" element={<AnnouncementsPage key={user._id} />} />
              <Route path="admin-profile" element={<AdminProfile />} />
              <Route path="/add-employee" element={<AddEmployee/>}/>
              <Route path="/add-manager" element={<AddManager/>}/>
               <Route path="/add-department" element={<AddNewDepartment/>}/>
              <Route path="/manager-profile/:id" element={<ManagerProfile/>}/>
               <Route path="/update-dept/:id" element={<UpdateDepartment/>}/>
               <Route path="edite-manager/:id" element={<EditeManagerDetails/>}/>
               <Route path="dept-details/:id" element={<DepartmentDetails/>}/>
                <Route path="edite-profile" element={<UpdateAdminProfile/>}/>
                <Route path="/admin-notification/leave" element={<ManagerLeaveComponent/>}/>
                <Route path="/admin-notification/attendance" element={<ManagersAttendenceComponent/>}/>
              
            </>
          )}
        </Route>
      )}
    </Routes>
  );
};

export default Body;
