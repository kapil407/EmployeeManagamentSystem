import { lazy, Suspense } from "react";
import SessionGate from "./Auth/SessionGate.jsx";
import { Routes, Route } from "react-router-dom";
import Homepage from "./Home/HomePage.jsx";
import { useSelector } from "react-redux";
import NotificationsLayout from "./Manager/NotificationsLayout.jsx";
import EmployeeNotificationsLayout from "./Employee/NotificationsLayout.jsx";

const LoginHandler = lazy(() => import("./Auth/Login.jsx"));
const RegisterController = lazy(() => import("./Auth/Register.jsx"));
const AdminDashboard = lazy(() => import("./Dashboard/AdminDashboard.jsx"));
const EmployeeDashboard = lazy(() => import("./Dashboard/EmployeeDashboard.jsx"));
const ManagerDashboard = lazy(() => import("./Dashboard/ManagerDashboard.jsx"));
const HomeLandingPage = lazy(() => import("./LandingPages/HomeLandingPage.jsx"));
const AllEmployee = lazy(() => import("./Admin/Employee/EmployeeProfileCard.jsx"));
const AllManagerProfile = lazy(() => import("./Admin/OperationOnManager/Managers_Profile.jsx"));
const AllDepartment = lazy(() => import("./Admin/Department/departmentCard.jsx"));
const Report = lazy(() => import("./Admin/Report.jsx"));
const AnnouncementsPage = lazy(() => import("./Announcements/AnnouncementsPage.jsx"));
const Notification = lazy(() => import("./Admin/Notification.jsx"));
const AdminProfile = lazy(() => import("./Admin/Profile.jsx"));
const AddEmployee = lazy(() => import("./Admin/Employee/AddEmployee.jsx"));
const AddManager = lazy(() => import("./Admin/OperationOnManager/AddManager.jsx"));
const ManagerProfile = lazy(() => import("./Admin/OperationOnManager/Manager_Profile.jsx"));
const AddNewDepartment = lazy(() => import("./Admin/Department/AddDepartment.jsx"));
const UpdateDepartment = lazy(() => import("./Admin/Department/UpdateDepartment.jsx"));
const EditeManagerDetails = lazy(() => import("./Admin/OperationOnManager/EditeManagerDetails.jsx"));
const DepartmentDetails = lazy(() => import("./Admin/Department/DepartmentDetails.jsx"));
const MyProfileComponent = lazy(() => import("./Manager/MyProfile.jsx"));
const TeamMembersComponent = lazy(() => import("./Manager/TeamMemebers.jsx"));
const AttendenceComponent = lazy(() => import("./Manager/Attendence.jsx"));
const LeaveComponent = lazy(() => import("./Manager/TeamLeave.jsx"));
const MyTaskComponent = lazy(() => import("./Manager/MyTasks.jsx"));
const NotificationComponent = lazy(() => import("./Manager/Notification.jsx"));
const UpdateProfile = lazy(() => import("./Manager/UpdateProfile.jsx"));
const UpdateAdminProfile = lazy(() => import("./Admin/UpdateProfile.jsx"));
const EmployeeProfile = lazy(() => import("./Admin/Employee/EmployeeProfile.jsx"));
const EmpProfile = lazy(() => import("./Employee/MyProfile.jsx"));
const EmpAttendence = lazy(() => import("./Employee/Attendence.jsx"));
const EmpApplyLeave = lazy(() => import("./Employee/Leave.jsx"));
const EmpSalary = lazy(() => import("./Employee/Salary.jsx"));
const EmpNotification = lazy(() => import("./Employee/Notification.jsx"));
const EditeEmpProfile = lazy(() => import("./Employee/Editeprofile.jsx"));
const EmployeeTasks = lazy(() => import("./Employee/MyTasks.jsx"));
const TeamEmployeeProfile = lazy(() => import("./Manager/EmployeeProfile.jsx"));
const ApplyLeaveComponent = lazy(() => import("./Manager/ApplyLeave.jsx"));
const ManagerLeaveComponent = lazy(() => import("./Admin/LeaveRequests.jsx"));
const ManagersAttendenceComponent = lazy(() => import("./Admin/EmployeeAttendence.jsx"));

function PageLoader() {
  return (
    <div role="status" className="grid min-h-screen place-items-center bg-slate-950 text-white">
      Loading page...
    </div>
  );
}

const Body = () => {
  const { user } = useSelector((store) => store.user);

  return (
    <Suspense fallback={<PageLoader />}>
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
    </Suspense>
  );
};

export default Body;
