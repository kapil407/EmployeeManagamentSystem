import { markMissingAttendance } from "../src/Controller/AttendenceCron.js";
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import express from "express";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import employeeRouter from "../src/Routes/EmployeeRoute.js";
import managerRouter from "../src/Routes/ManagerRoute.js";
import { indiaDay } from "../src/Utils/WorkDay.js";
import review from "../src/Controller/Manager/LeaveStatusUpdate.js";
import Attendance from "../src/Models/Attendance.js";
import Session from "../src/Models/Session.js";
import bcrypt from "bcrypt";
import User from "../src/Models/User.js";
import authRouter from "../src/Routes/AuthRoute.js";
import logout from "../src/Controller/User/Logout.js";
import isVerify from "../src/Middleware/isVerify.js";

test("staff login, leave access, approval, check-in and logout", async (t) => {
  process.env.accessToken_Secret = randomUUID();
  process.env.refreshToken_Secret = randomUUID();
  await mongoose.connect("mongodb://127.0.0.1:27017/rotation_" + randomUUID(), {
    serverSelectionTimeoutMS: 3000,
  });
  t.after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const email = "admin@example.com";
  const password = "test-password";
  const admin = await User.create({
    name: "Test", lastName: "Admin", email, role: "ADMIN",
    password: await bcrypt.hash(password, 4),
  });
  const app = express();
  app.use(express.json(), cookieParser(), authRouter, employeeRouter, managerRouter);
  app.patch("/review", isVerify, review);
  app.post("/logout", logout);
  app.post("/protected", isVerify, (req, res) => res.sendStatus(200));
  const server = app.listen(0, "127.0.0.1");
  await new Promise(resolve => server.once("listening", resolve));
  t.after(() => server.close());
  async function post(path, cookie = "", extra = {}, method = "POST") {
    const response = await fetch("http://127.0.0.1:" + server.address().port + path, {
      method,
      headers: { cookie, "Content-Type": "application/json" },
      body: method === 'GET' ? undefined : JSON.stringify({ email, password, ...extra }),
    });
    const cookies = response.headers.getSetCookie();
    for (const value of cookies) assert.match(value, /HttpOnly/);
    return {
      status: response.status,
      cookie: cookies.map(c => c.split(";")[0]).join("; "),
      body: await response.text(),
    };
  }


  const adminLogin = await post("/login");
  assert.equal(JSON.parse(adminLogin.body).mode, "WORK");
  const date = indiaDay();
  const choose = (cookie, mode) => post("/session-mode", cookie, { mode }, "PATCH");
  for (const role of ["EMPLOYEE", "MANAGER"]) {
    const email = role.toLowerCase() + "@example.com";
    const person = await User.create({
      name: "Test", lastName: role, email, role, manager: admin._id,
      password: await bcrypt.hash(password, 4),
    });
    const today = { employee: person._id, date };
    const login = () => post("/login", "", { email });
    const first = await login();
    assert.equal(JSON.parse(first.body).mode, "PENDING");
    assert.equal((await post("/protected", first.cookie)).status, 403);
    const history = role === "EMPLOYEE" ? "/get-leavehistory" : "/get-my-leavehistory";
    assert.equal((await post(history, first.cookie, {}, "GET")).status, 403);
    assert.equal((await choose(first.cookie, "LEAVE")).status, 200);
    const rotated = await post("/refresh-token", first.cookie);
    const cookie = rotated.cookie;
    assert.equal(JSON.parse((await post("/session-mode", cookie, {}, "GET")).body).mode, "LEAVE");
    assert.equal((await post(history, cookie, {}, "GET")).status, 200);
    assert.equal((await post("/protected", cookie)).status, 403);
    const applied = await post(role === "EMPLOYEE" ? "/apply-leave" : "/apply-my-leave", cookie, {
      leaveType: "Sick", startDate: date, endDate: date, totalDays: 1, reason: "Test",
    });
    assert.equal(applied.status, 201, applied.body);
    await markMissingAttendance(date);
    assert.equal((await post("/logout", cookie)).status, 200);
    assert.equal(await Attendance.countDocuments(today), 0);

    const id = JSON.parse(applied.body).newApply._id;
    const decide = status => post("/review", adminLogin.cookie, { id, status }, "PATCH");
    assert.equal((await decide("Approved")).status, 200);
    await markMissingAttendance(date);
    const next = await login();
    assert.equal((await choose(next.cookie, "WORK")).status, 409);
    assert.equal((await Attendance.findOne(today)).status, "On Leave");
    assert.equal((await decide("Rejected")).status, 200);
    assert.equal((await choose(next.cookie, "LEAVE")).status, 200);
    const another = await login();
    await choose(another.cookie, "LEAVE");
    const starts = await Promise.all([choose(next.cookie, "WORK"), choose(next.cookie, "WORK")]);
    assert.deepEqual(starts.map(r => r.status), [200, 200]);
    assert.equal((await post("/protected", next.cookie)).status, 200);
    assert.equal((await choose(next.cookie, "LEAVE")).status, 409);
    assert.equal(await Attendance.countDocuments(today), 1);
    const record = await Attendance.findOne(today);
    assert.ok(record.checkIn);
    assert.equal(record.status, "In-Progress");
    const again = await login();
    assert.equal(JSON.parse(again.body).mode, "WORK");
    assert.equal((await post("/protected", again.cookie)).status, 200);
    const mode = JSON.parse((await post("/session-mode", again.cookie, {}, "GET")).body);
    assert.equal(mode.mode, "WORK");
    assert.equal(mode.hasCheckIn, true);
    assert.equal((await Attendance.findOne(today)).checkIn.getTime(), record.checkIn.getTime());
    await post("/logout", another.cookie);
    assert.equal((await Attendance.findOne(today)).checkOut, null);
    await post("/logout", again.cookie);
    assert.equal((await Attendance.findOne(today)).checkOut, null);
    await post("/logout", next.cookie);
    const closed = await Attendance.findOne(today);
    assert.ok(closed.checkOut);
    const afterCheckout = await login();
    assert.equal(JSON.parse(afterCheckout.body).mode, "WORK");
    assert.equal((await post("/protected", afterCheckout.cookie)).status, 200);
    await post("/logout", afterCheckout.cookie);
    assert.equal((await Attendance.findOne(today)).checkOut.getTime(), closed.checkOut.getTime());
    assert.equal(await Session.countDocuments({ user: person._id }), 0);

    // A previous day's check-in does not bypass the next day's choice.
    await Attendance.updateOne(today, { $set: { date: new Date(Date.parse(date) - 86400000) } });
    const newDay = await login();
    assert.equal(JSON.parse(newDay.body).mode, "PENDING");
    await post("/logout", newDay.cookie);
  }
});
