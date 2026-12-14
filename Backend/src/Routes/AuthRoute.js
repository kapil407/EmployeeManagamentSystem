import express from "express";
import {registerController} from '../Controller/Auth/Register.js'
import refreshSession from "../Token_Rotation/tokens_generate.js";

import loginController from '../Controller/Auth/Login.js'
import ForgotPasswordController from "../Controller/Auth/ForgotPassword.js";

import { verifySession } from "../Middleware/isVerify.js";
import { getMode, chooseMode } from "../Controller/Auth/SessionMode.js";
import { listDevices, revokeDevice } from "../Controller/Auth/Devices.js";
import logout from "../Controller/User/Logout.js";

const authRouter = express.Router();
authRouter.post("/register", registerController);

// Keep the legacy reset flow off public deployments until it verifies ownership.
if (process.env.NODE_ENV !== "production") {
  authRouter.patch("/reset-password", ForgotPasswordController);
}

authRouter.post("/login", loginController);
authRouter.post("/refresh-token", refreshSession);


authRouter.get("/session-mode", verifySession, getMode);
authRouter.patch("/session-mode", verifySession, chooseMode);
authRouter.get("/sessions", verifySession, listDevices);
authRouter.delete("/sessions/:id", verifySession, revokeDevice);
authRouter.delete("/sessions", verifySession, logout);

export default authRouter;
