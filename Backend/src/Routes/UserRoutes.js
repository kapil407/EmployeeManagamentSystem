import express from "express";
import isVerify, { allowLeave } from "../Middleware/isVerify.js";
import getMyProfileController from "../Controller/User/GetMyProfile.js";
import updateMyProfileController from "../Controller/User/UpdateMyProfile.js";

import changePasswordController from "../Controller/User/ChangePassword.js";
import logOutController from "../Controller/User/Logout.js";
import ChangeEmailController from "../Controller/User/ChangeEmail.js";
import UpdateProfileImageController from "../Controller/User/UpdateProfileImage.js";
import upload from "../Middleware/multer.js";
import fetchMyAttendence from "../Controller/User/GetMyAttednce.js";
const profileRouter = express.Router();



profileRouter.get("/my-profile/:id", allowLeave, getMyProfileController);

// Both update their profile

profileRouter.patch("/update-myProfile", allowLeave, updateMyProfileController);

profileRouter.patch("/change-password", allowLeave, changePasswordController); // this can only be done if user is already login
profileRouter.patch('/change-email',allowLeave,ChangeEmailController);
profileRouter.patch('/change-profileImage',allowLeave, upload.single("image"),UpdateProfileImageController);
profileRouter.get('/get-myattendence',isVerify,fetchMyAttendence);

profileRouter.post("/logout", logOutController);

export default profileRouter;
