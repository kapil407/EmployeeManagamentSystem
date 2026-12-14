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

// Allowed frontend origins
const allowedOrigins = new Set([
  ...origins,
  "http://localhost:5173",
  "https://ems-8uid.onrender.com",
]);

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow Android, Postman and server-to-server requests
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }

      console.log("Blocked CORS origin:", origin);

      return callback(Object.assign(new Error("Origin not allowed by CORS"), { status: 403 }));
    },

    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

app.use(cookieParser());
app.use(express.json());

// Root route
app.get("/", (req, res) => {
  return res.status(200).json({
    message: "Employee Management System API is running",
    success: true,
  });
});

// Health check
app.get("/health", (_req, res) => {
  const ready = mongoose.connection.readyState === 1;

  res.status(ready ? 200 : 503).json({ ready });
});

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

// Routes
app.use("/", authRouter);
app.use("/", profileRouter);
app.use("/", GeminiRouter);
app.use("/", adminauthRouter);
app.use("/", employeeRouter);
app.use("/", managerRouter);
app.use("/api/tasks", tasksRouter);
app.use("/api/announcements", announcementRouter);

// Start server
try {
  await dbConnect();

  app.listen(port, "0.0.0.0", () => {
    console.log("Server listening on port " + port);
    initAttendanceCrons();
  });
} catch (error) {
  console.error(
    "Backend startup failed:",
    error.name,
    "Check mongoUrl and database network access."
  );

  process.exitCode = 1;
}
