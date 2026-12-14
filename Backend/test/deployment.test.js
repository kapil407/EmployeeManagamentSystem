import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:net";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { serverConfig } from "../config/server.js";

const env = {
  mongoUrl: "mongodb://127.0.0.1:27017/deploy_test_" + randomUUID(),
  accessToken_Secret: randomUUID(),
  refreshToken_Secret: randomUUID(),
};

test("development defaults and invalid deployment settings", () => {
  assert.equal(serverConfig(env).port, 5200);
  assert.throws(() => serverConfig({ ...env, PORT: "invalid" }), /PORT/);
  assert.throws(() => serverConfig({ ...env, mongoUrl: "" }), /mongoUrl/);
  assert.throws(() => serverConfig({ ...env, FRONTEND_URL: "https://*.example.com" }));
});

test("production startup, CORS, login cookies and health", { timeout: 30000 }, async t => {
  const probe = createServer();
  probe.listen(0, "127.0.0.1");
  await once(probe, "listening");
  const port = probe.address().port;
  await new Promise(resolve => probe.close(resolve));
  const origin = "https://portal.example.com";
  const base = "http://127.0.0.1:" + port;
  const child = spawn(process.execPath, ["index.js"], {
    cwd: fileURLToPath(new URL("../", import.meta.url)),
    windowsHide: true,
    env: {
      ...process.env, ...env, PORT: String(port), NODE_ENV: "production",
      DOTENV_CONFIG_PATH: ".env.example", GEMINI_API_KEY: "", FRONTEND_URL: origin + "/",
    },
  });
  t.after(async () => {
    if (child.exitCode === null && !child.signalCode) {
      const closed = once(child, "close");
      child.kill();
      await closed;
    }
    const db = await mongoose.createConnection(env.mongoUrl, { serverSelectionTimeoutMS: 3000 }).asPromise();
    try { await db.dropDatabase(); } finally { await db.close(); }
  });

  await new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", () => reject(new Error("Startup failed")));
    child.stdout.on("data", chunk => {
      if (chunk.toString().includes("Server listening")) resolve();
    });
  });
  assert.deepEqual(await (await fetch(base + "/health")).json(), { ready: true });
  for (const site of [origin, "http://localhost:5173"]) {
    const response = await fetch(base + "/login", {
      method: "OPTIONS", headers: { Origin: site, "Access-Control-Request-Method": "POST" },
    });
    assert.equal(response.status, 204);
    assert.equal(response.headers.get("access-control-allow-origin"), site);
    assert.equal(response.headers.get("access-control-allow-credentials"), "true");
  }
  assert.equal((await fetch(base + "/sessions", { headers: { Origin: origin + ".invalid" } })).status, 403);
  assert.equal((await fetch(base + "/sessions")).status, 401);
  assert.equal((await fetch(base + "/reset-password", { method: "PATCH" })).status, 404);
  const options = {
    method: "POST", headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Test", lastName: "User", email: "deploy@example.com", password: randomUUID() }),
  };
  const registered = await fetch(base + "/register", options);
  assert.equal(registered.status, 200);
  assert.equal((await registered.json()).user.password, undefined);
  const login = await fetch(base + "/login", options);
  assert.equal(login.status, 200);
  const cookies = login.headers.getSetCookie();
  assert.equal(cookies.length, 2);
  for (const cookie of cookies) {
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /Secure/);
    assert.match(cookie, /SameSite=None/);
    assert.match(cookie, /Partitioned/);
  }
  const { sessionId } = await login.json();
  const session = await fetch(base + "/sessions", {
    headers: { Origin: origin, Cookie: cookies.map(c => c.split(";")[0]).join("; ") },
  });
  assert.equal(session.status, 200);
  assert.equal((await session.json()).devices.find(d => d.current).id, sessionId);
});
