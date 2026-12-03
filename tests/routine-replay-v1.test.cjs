"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

test("replay client saves the last day through the API and returns to day 1", async () => {
  const listeners = new Map();
  let profile = { userId: "person-a" };
  let server = { "lumispa-boost/ar": { cycle: 1, currentDay: 5, completedDays: [1, 2, 3, 4] } };
  const requests = [];
  const window = {
    BackendAPI: { getProfile: () => profile },
    addEventListener(name, fn) { listeners.set(name, fn); },
    dispatchEvent(event) { listeners.get(event.type)?.(event); }
  };
  const context = { window, Event: class { constructor(type) { this.type = type; } },
    document: { body: { dataset: { activeView: "" } } },
    console, fetch: async (url, options) => {
      requests.push({ url, options });
      if (options?.method === "POST") {
        server["lumispa-boost/ar"] = { cycle: 2, currentDay: 1, completedDays: [] };
        return { ok: true, json: async () => ({ userId: "person-a", routineId: "lumispa-boost/ar", state: server["lumispa-boost/ar"] }) };
      }
      return { ok: true, json: async () => ({ userId: profile.userId, states: server }) };
    }
  };
  const code = fs.readFileSync(path.join(__dirname, "..", "routine-replay-v1.js"), "utf8");
  vm.runInNewContext(code, context);
  await window.NuRoutineReplayV1.refresh();
  await window.NuRoutineReplayV1.complete("lumispa-boost/ar", 5);
  assert.deepEqual(JSON.parse(JSON.stringify(window.NuRoutineReplayV1.state("lumispa-boost/ar"))),
    { cycle: 2, currentDay: 1, completedDays: [] });
  assert.equal(requests[1].options.method, "POST");
  assert.equal(JSON.parse(requests[1].options.body).day, 5);
  profile = { userId: "person-b" };
  assert.equal(window.NuRoutineReplayV1.state("lumispa-boost/ar"), null);
});
