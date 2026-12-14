import "dotenv/config";
import mongoose from "mongoose";
import { serverConfig } from "./config/server.js";
import express from "express";
import dbConnect from "./config/Db.js";
import cors from "cors";
import authRouter from "./src/Routes/AuthRoute.js";

import cookieParser from "cookie-parser";
import profileRouter from "./src/Routes/UserRoutes.js";
import GeminiRouter from "./src/Routes/Gemini.js";
import adminauthRouter from "./src/Routes/AdminRoute.js";
import Department from "./src/Models/Department.js";
import employeeRouter from "./src/Routes/EmployeeRoute.js";
import managerRouter from "./src/Routes/ManagerRoute.js";
import tasksRouter from "./src/Routes/TasksRoutes.js";
import announcementRouter from "./src/Routes/AnnouncementRoutes.js";
import initAttendanceCrons from "./src/Controller/AttendenceCron.js";

const { port, origins } = serverConfig(process.env);
const app = express();

app.get("/", (req, res) => {
  return res.status(200).json({
    message: "Employee Management System API is running",
    success: true,
  });
});

app.get("/health", (_req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ ready });
});

// Native mobile requests may have no Origin. Browser credentials are limited to known sites.
app.use((req, res, next) => {
  const origin = req.get("Origin");
  if (origin && !origins.has(origin)) {
    return res.status(403).json({ message: "Origin not allowed" });
  }
  next();
});
app.use(cors({ origin: [...origins], credentials: true }));
app.use(cookieParser());
app.use(express.json());

// Get all departments
app.get("/api/departments", async (req, res) => {
  try {
    const department = await Department.find();

    return res.status(200).json({ department });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
});

app.use("/", authRouter);
app.use("/", profileRouter);
app.use("/", GeminiRouter);
app.use("/", adminauthRouter);
app.use("/", employeeRouter);
app.use("/", managerRouter);
app.use("/api/tasks", tasksRouter);
app.use("/api/announcements", announcementRouter);

try {
  await dbConnect();
  app.listen(port, "0.0.0.0", () => {
    console.log("Server listening on port " + port);
    initAttendanceCrons();
  });
} catch (error) {
  console.error("Backend startup failed:", error.name, "Check mongoUrl and database network access.");
  process.exitCode = 1;
}
