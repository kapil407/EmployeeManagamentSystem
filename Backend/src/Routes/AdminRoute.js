import  express from 'express' 
import isVerify from '../Middleware/isVerify.js'   
import Authorization from '../Middleware/Authorization.js' 
import {createEmpController,updateEmpController,deleteEmpController,getAllEmployee, GetEmpByIdController, UpdateEmpAnnualpackage, SearchEmployee } from '../Controller/Admin/Employee.Controller.js';
import { createManagerController,updateManager,deleteManager,getAllManager,GetManagerById, SearchManager, fetchManagerLeave } from '../Controller/Admin/Manager.Controller.js';
import { createDepartmentController, deleteDepartmentController, getAllDepartmentController, updateDepartmentController,GetDepartmentById, SearchDepartment } from '../Controller/Admin/Department.Controller.js';
import SearchLeaveController from '../Controller/Manager/Searchleave.js';
import UpdateLeaveStatus from '../Controller/Manager/LeaveStatusUpdate.js';
import getEmployeeAttendenceController from '../Controller/Admin/EmployeesAttendence.js';
import getEmpLeave from '../Controller/Admin/GetEmpLeave.js';
import fetchManagerTeam from '../Controller/Admin/FetchManagerTeam.js';
import getAllEmployees from '../Controller/Admin/GetAllEmployee.js';
import getReport from '../Controller/Admin/GetReport.js';

const adminauthRouter=express.Router();

adminauthRouter.get('/api/admin/report', isVerify, Authorization('ADMIN'), getReport);

// employee manage
     adminauthRouter.post('/create-employee',isVerify,Authorization("ADMIN"),createEmpController);
     adminauthRouter.patch('/update-employee/:id',isVerify,Authorization('ADMIN'),updateEmpController);
     adminauthRouter.delete('/delete-employee/:id',isVerify,Authorization('ADMIN'),deleteEmpController);
     adminauthRouter.get('/get-all-employee',isVerify,Authorization('ADMIN'),getAllEmployee);
     adminauthRouter.get('/get-empById/:id',isVerify,Authorization("ADMIN"),GetEmpByIdController)
     adminauthRouter.patch('/update-annualPackage/:id',isVerify,Authorization("ADMIN"),UpdateEmpAnnualpackage)
     adminauthRouter.post('/search-employee',isVerify,Authorization("ADMIN"),SearchEmployee)
     adminauthRouter.get('/get-emp-leave',isVerify,Authorization("ADMIN"),getEmpLeave);
     adminauthRouter.get('/get-all-employees',isVerify,Authorization('ADMIN'),getAllEmployees)

// manager manage

     adminauthRouter.post('/create-manager',isVerify,Authorization('ADMIN'),createManagerController);
     adminauthRouter.patch('/update-manager/:id',isVerify,Authorization('ADMIN'),updateManager);
     adminauthRouter.delete('/delete-manager/:id',isVerify,Authorization('ADMIN'),deleteManager);
     adminauthRouter.get('/get-all-manager',isVerify,Authorization('ADMIN'),getAllManager);
      adminauthRouter.get('/get-managerById/:id',isVerify,Authorization("ADMIN"),GetManagerById);
      adminauthRouter.post('/search-manager',isVerify,Authorization("ADMIN"),SearchManager);
      adminauthRouter.get('/get-managerleave',isVerify,Authorization('ADMIN','MANAGER'),fetchManagerLeave);
      adminauthRouter.post('/manager-leave/search-leave',isVerify,Authorization('ADMIN'),SearchLeaveController)
      adminauthRouter.patch('/admin/Update-Leavestatus',isVerify,Authorization('ADMIN'),UpdateLeaveStatus);
      adminauthRouter.get('/get-Allemployee-attendence',isVerify,Authorization('ADMIN'),getEmployeeAttendenceController)
      adminauthRouter.get('/get-manager-team/:id',isVerify,Authorization("ADMIN"),fetchManagerTeam);
     
     // Department manage 

     adminauthRouter.post('/create-department',isVerify,Authorization('ADMIN'),createDepartmentController);
     adminauthRouter.patch('/update-department/:id',isVerify,Authorization('ADMIN'),updateDepartmentController);
     adminauthRouter.delete('/delete-department/:id',isVerify,Authorization('ADMIN'),deleteDepartmentController);
     adminauthRouter.get('/get-all-department',isVerify,Authorization('ADMIN'),getAllDepartmentController);
     adminauthRouter.get('/get-deptById/:id',isVerify,Authorization("ADMIN"),GetDepartmentById);
     adminauthRouter.post('/search-department',isVerify,Authorization("ADMIN"),SearchDepartment)

export default adminauthRouter;
