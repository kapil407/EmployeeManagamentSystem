import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import express from "express";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import Session from "../src/Models/Session.js";
import bcrypt from "bcrypt";
import User from "../src/Models/User.js";
import authRouter from "../src/Routes/AuthRoute.js";
import logout from "../src/Controller/User/Logout.js";
import isVerify from "../src/Middleware/isVerify.js";

test("single-use refresh and per-session logout", async (t) => {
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
  await User.create({
    name: "Test", lastName: "Admin", email, role: "ADMIN",
    password: await bcrypt.hash(password, 4),
  });
  const app = express();
  app.use(express.json(), cookieParser(), authRouter);
  app.post("/logout", logout);
  app.post("/protected", isVerify, (req, res) => res.sendStatus(200));
  const server = app.listen(0, "127.0.0.1");
  await new Promise(resolve => server.once("listening", resolve));
  t.after(() => server.close());
  async function post(path, cookie = "", extra = {}, method = "POST", platform) {
    const response = await fetch("http://127.0.0.1:" + server.address().port + path, {
      method,
      headers: { cookie, "Content-Type": "application/json", ...(platform && { "X-Mobile-Platform": platform }) },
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

  const first = await post("/login", "", {}, "POST", "android");
  const mobile = JSON.parse((await post("/sessions", first.cookie, {}, "GET")).body).devices[0];
  assert.equal(mobile.current, true);
  assert.equal(mobile.browser, "EmpManage");
  assert.equal(mobile.deviceName, "Android");
  assert.equal((await post("/sessions/" + mobile.id, first.cookie, {}, "DELETE")).status, 400);
  assert.equal(first.status, 200);
  assert.doesNotMatch(first.body, /password|refreshToken|accessToken/);
  const other = await post("/login");
  assert.equal((await post("/protected")).status, 401);
  assert.equal((await post("/refresh-token", "refreshToken=invalid")).status, 401);
  const access = first.cookie.split("; ")[0].split("=")[1];
  const { userId, sessionId } = jwt.decode(access);
  const expired = jwt.sign({ userId, sessionId, type: "access" },
    process.env.accessToken_Secret, { expiresIn: -1 });
  const denied = await post("/protected", "accessToken=" + expired);
  assert.equal(denied.status, 401);
  assert.equal(JSON.parse(denied.body).code, "ACCESS_REQUIRED");
  const refreshOnly = first.cookie.split("; ")[1];
  const results = await Promise.all([
    post("/refresh-token", refreshOnly), post("/refresh-token", refreshOnly),
  ]);
  assert.deepEqual(results.map(r => r.status).sort(), [200, 401]);
  assert.equal(results.find(r => r.status === 401).cookie, "");
  const rotated = results.find(r => r.status === 200);
  assert.notEqual(rotated.cookie, first.cookie);
  assert.equal((await post("/refresh-token", first.cookie)).status, 401);
  assert.equal((await post("/protected", rotated.cookie)).status, 200);
  const ended = await post("/logout", rotated.cookie.split("; ")[1]);
  assert.equal(ended.cookie, "accessToken=; refreshToken=");
  assert.equal((await post("/protected", rotated.cookie)).status, 401);
  assert.equal((await post("/refresh-token", rotated.cookie)).status, 401);
  const relogin = await post("/login", other.cookie);
  assert.equal(relogin.status, 200);
  assert.equal((await post("/protected", other.cookie)).status, 401);
  const attempts = await Promise.all(Array.from({ length: 4 }, () => post("/login")));
  assert.deepEqual(attempts.map(r => r.status).sort(), [200, 409, 409, 409]);
  const blocked = attempts.find(r => r.status === 409);
  assert.equal(blocked.cookie, "");
  assert.doesNotMatch(blocked.body, /refreshHash|password/);
  const list = JSON.parse((await post("/sessions", relogin.cookie, {}, "GET")).body);
  assert.equal(list.limit, 2);
  assert.equal(list.devices.length, 2);
  const selected = list.devices.find(device => !device.current);
  const replacement = await post("/login", "", { replaceSessionId: selected.id });
  assert.equal(replacement.status, 200);
  assert.equal((await post("/login", "", { replaceSessionId: selected.id })).status, 409);
  const removed = attempts.find(r => r.status === 200);
  assert.equal((await post("/protected", removed.cookie)).status, 401);
  assert.equal((await post("/refresh-token", removed.cookie)).status, 401);
  const alerts = JSON.parse((await post("/sessions", relogin.cookie, {}, "GET")).body).alerts;
  assert.equal(alerts.length, 2);
  assert.ok(alerts.some(alert => alert.id === selected.id));
  const currentId = list.devices.find(device => device.current).id;
  assert.equal((await post("/sessions/" + currentId, replacement.cookie, {}, "DELETE")).status, 200);
  assert.equal((await post("/protected", relogin.cookie)).status, 401);

  for (const role of ["EMPLOYEE", "MANAGER"]) {
    const email = role.toLowerCase() + "@example.com";
    await User.create({ email, role, name: "Test", lastName: role, password: await bcrypt.hash(password, 4) });
    const logins = await Promise.all(Array.from({ length: 4 }, () => post("/login", "", { email })));
    assert.deepEqual(logins.map(r => r.status).sort(), [200, 200, 200, 409]);
    const cookie = logins.find(r => r.status === 200).cookie;
    const devices = JSON.parse((await post("/sessions", cookie, {}, "GET")).body).devices;
    assert.equal((await post("/sessions/" + devices[0].id, replacement.cookie, {}, "DELETE")).status, 404);
    assert.equal((await post("/sessions", cookie, {}, "DELETE")).status, 200);
    for (const result of logins.filter(r => r.cookie)) {
      assert.equal((await post("/refresh-token", result.cookie)).status, 401);
    }
  }
  const independent = await post("/refresh-token", replacement.cookie);
  assert.equal(independent.status, 200);
  await Session.updateMany({}, { expiresAt: new Date(0) });
  assert.equal((await post("/refresh-token", independent.cookie)).status, 401);
});
