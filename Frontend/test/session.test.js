import test from "node:test";
import assert from "node:assert/strict";
import axios from "axios";
import { confirmLogin, installSessionRefresh } from "../src/Auth/session.js";
import { API_END_POINT } from "../src/constant.js";

test("only the newly signed in device can open the dashboard", async () => {
  const client = { async get(url, options) {
    assert.equal(url, API_END_POINT + "/sessions");
    assert.equal(options.withCredentials, true);
    return { data: { devices: [{ id: "new", current: true }, { id: "other", current: false }] } };
  } };
  assert.equal(await confirmLogin(client, "new"), true);
  assert.equal(await confirmLogin(client, "other"), false);
  client.get = async () => { throw { response: { status: 401 } }; };
  assert.equal(await confirmLogin(client, "new"), false);
});

function setup(refreshStatus) {
  globalThis.window = { location: { origin: "http://localhost:5173" } };
  const counts = { refresh: 0, expired: 0, calls: 0 };
  const adapter = async config => {
    assert.equal(config.withCredentials, true);
    const refresh = config.url.endsWith("/refresh-token");
    if (refresh) {
      counts.refresh++;
      await new Promise(resolve => setTimeout(resolve, 10));
    } else counts.calls++;
    if (config.url === "/slow" && !config.retried) {
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    const status = refresh ? refreshStatus :
      config.retried && config.url !== "/always" ? 200 : 401;
    const response = { status, config, data: { code: "ACCESS_REQUIRED" } };
    if (status !== 200) throw new axios.AxiosError("failed", null, config, null, response);
    return response;
  };
  const api = axios.create({ baseURL: API_END_POINT, adapter });
  const tasks = axios.create({ baseURL: API_END_POINT + "/api/tasks", adapter });
  installSessionRefresh([api, tasks], () => "user", () => { counts.expired++; });
  return { api, tasks, counts };
}

test("concurrent API and task requests share one refresh and retry once", async () => {
  const { api, tasks, counts } = setup(200);
  await Promise.all([api.get("/profile"), api.get("/slow"), tasks.post("/submit", { id: 1 })]);
  assert.deepEqual(counts, { refresh: 1, expired: 0, calls: 6 });
  await assert.rejects(api.get("/always"));
  assert.deepEqual(counts, { refresh: 2, expired: 0, calls: 8 });
});

test("only a rejected refresh signs out, and public routes never refresh", async () => {
  for (const status of [401, 500]) {
    const { api, tasks, counts } = setup(status);
    await assert.rejects(api.post("/login"));
    await assert.rejects(api.post("/logout"));
    await Promise.all([assert.rejects(api.get("/profile")), assert.rejects(tasks.get("/mine"))]);
    assert.deepEqual(counts, { refresh: 1, expired: status === 401 ? 1 : 0, calls: 4 });
  }
});
