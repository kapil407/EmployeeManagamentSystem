import express from 'express'

import isVerify, { allowLeave } from '../Middleware/isVerify.js';
import { ApplyLeave } from '../Controller/Employee/ApplyLeave.js';
import GetLeavehistory from '../Controller/Employee/MyleaveHistory.js';
import Authorization from '../Middleware/Authorization.js';
import { dismissEmployeeNotification, getEmployeeNotifications, getEmployeeUnreadCount, readEmployeeNotifications } from '../Controller/Employee/Notifications.js';
const employeeRouter=express.Router();
const employeeOnly = Authorization('EMPLOYEE');

employeeRouter.get('/employee/notifications', isVerify, employeeOnly, getEmployeeNotifications);
employeeRouter.get('/employee/notifications/unread', isVerify, employeeOnly, getEmployeeUnreadCount);
employeeRouter.patch('/employee/notifications/read', isVerify, employeeOnly, readEmployeeNotifications);
employeeRouter.patch('/employee/notifications/:key/read', isVerify, employeeOnly, readEmployeeNotifications);
employeeRouter.delete('/employee/notifications/:key', isVerify, employeeOnly, dismissEmployeeNotification);

employeeRouter.post('/apply-leave',allowLeave,employeeOnly,ApplyLeave);
employeeRouter.get('/get-leavehistory',allowLeave,employeeOnly,GetLeavehistory)
export default employeeRouter;
