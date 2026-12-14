import express from "express";
import isVerify, { allowLeave } from "../Middleware/isVerify.js";
import ApplyLeave from "../Controller/Manager/ApplyLeave.js";
import GetTeamLeave from "../Controller/Manager/TeamLeave.js";
import Authorization from "../Middleware/Authorization.js";
import UpdateLeaveStatus from "../Controller/Manager/LeaveStatusUpdate.js";

import SearchLeaveController from "../Controller/Manager/Searchleave.js";
import getMyTeam from "../Controller/Manager/GetMyTeam.js";
import getTeamMemberProfile from "../Controller/Manager/GetTeamMemberProfile.js";
import SearchTeamMember from "../Controller/Manager/SearchTeamMember.js";
import fetchEmployeeAttendence from "../Controller/Manager/FetchEmpAttendence.js";
import getAllLeave from "../Controller/Manager/MyLeaveHistory.js";
import { getNotifications, getUnreadCounts, markNotificationRead } from "../Controller/Manager/Notifications.js";

const managerRouter = express.Router();

managerRouter.get("/manager/notifications/unread", isVerify, Authorization("MANAGER"), getUnreadCounts);
managerRouter.get("/manager/notifications/:type", isVerify, Authorization("MANAGER"), getNotifications);
managerRouter.patch("/manager/notifications/:type/:id/read", isVerify, Authorization("MANAGER"), markNotificationRead);

managerRouter.post("/apply-my-leave", allowLeave, Authorization("MANAGER"), ApplyLeave);
managerRouter.get(
  "/get-All-teamleave",
  isVerify,
  Authorization("MANAGER"),
  GetTeamLeave,
);
managerRouter.get('/get-my-leavehistory',allowLeave,Authorization("MANAGER"),getAllLeave)
managerRouter.patch(
  "/manager/Update-Leavestatus",
  isVerify,
  Authorization("MANAGER"),

  UpdateLeaveStatus,
);

managerRouter.post(
  "/Emp-leave/search-leave",
  isVerify,
  Authorization("MANAGER"),
  SearchLeaveController,
);
managerRouter.get("/get-myteam", isVerify, Authorization("MANAGER"), getMyTeam);
managerRouter.get(
  "/get-team-empprofile/:id",
  isVerify,
  Authorization("MANAGER"),
  getTeamMemberProfile,
);
managerRouter.post(
  "/search-team-member",
  isVerify,
  Authorization("MANAGER"),
  SearchTeamMember,
);
managerRouter.get(
  "/get-Empattendence",
  isVerify,
  Authorization("MANAGER"),
  fetchEmployeeAttendence,
);
export default managerRouter;
