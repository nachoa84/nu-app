"use strict";
// Offline planning only. No database, HTTP requests, credentials or push delivery.
const assert = require("node:assert/strict");
const DEFAULT_ZONES = ["America/Argentina/Buenos_Aires", "America/Cancun", "America/Bogota", "America/Lima", "America/Santiago", "Europe/Madrid", "Europe/Rome", "Europe/Lisbon"];
const DEFAULT_CALLS = [{ id: "foco", timezone: "America/Argentina/Buenos_Aires", weekday: 2, time: "19:00" }];
function zoneKey(zone) {
  if (typeof zone !== "string" || !zone.trim()) throw new Error("Zona horaria requerida");
  return new Intl.DateTimeFormat("en", { timeZone: zone }).resolvedOptions().timeZone;
}
function buildPlan({ zones = DEFAULT_ZONES, calls = DEFAULT_CALLS, days = 30 } = {}) {
  if (!Array.isArray(zones) || !Array.isArray(calls)) throw new Error("zones y calls deben ser listas");
  if (!Number.isInteger(days) || days < 1 || days > 366) throw new Error("days debe estar entre 1 y 366");
  const seenZones = new Set();
  const routines = [];
  for (const timezone of zones) {
    const key = zoneKey(timezone);
    if (seenZones.has(key)) continue;
    seenZones.add(key);
    routines.push({ kind: "routine", timezone, cron: "0 7 * * *" });
  }
  const seenCalls = new Set();
  const reminders = calls.map(({ id, timezone, weekday, time }) => {
    zoneKey(timezone);
    if (typeof id !== "string" || !id.trim() || seenCalls.has(id)) throw new Error("ID de llamada ausente o repetido");
    seenCalls.add(id);
    if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) throw new Error("weekday debe estar entre 0 (domingo) y 6");
    if (typeof time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error("Horario inválido");
    const [h, m] = time.split(":").map(Number);
    const raw = h * 60 + m - 2;
    const minuteOfDay = (raw + 1440) % 1440;
    const day = raw < 0 ? (weekday + 6) % 7 : weekday;
    return { kind: "call", id, timezone, cron: `${minuteOfDay % 60} ${Math.floor(minuteOfDay / 60)} * * ${day}`, start: time, weekday };
  });
  const routineRuns = routines.length * days;
  const minRuns = routineRuns + reminders.length * Math.floor(days / 7);
  const maxRuns = routineRuns + reminders.length * Math.ceil(days / 7);
  return { dryRun: true, days, schedules: [...routines, ...reminders], runs: { previousMinuteCron: days * 1440, plannedMin: minRuns, plannedMax: maxRuns, reductionMinPct: Number((100 * (1 - maxRuns / (days * 1440))).toFixed(2)) } };
}
function selfTest() {
  const example = buildPlan({ zones: ["America/Argentina/Buenos_Aires", "America/Buenos_Aires", "Europe/Madrid"], days: 30 });
  assert.equal(example.schedules.length, 3);
  assert.equal(example.schedules[0].cron, "0 7 * * *");
  assert.equal(example.schedules[2].cron, "58 18 * * 2");
  assert.equal(example.runs.plannedMin, 64);
  assert.equal(example.runs.plannedMax, 65);
  const midnight = buildPlan({ zones: [], calls: [{ id: "midnight", timezone: "UTC", weekday: 0, time: "00:01" }] });
  assert.equal(midnight.schedules[0].cron, "59 23 * * 6");
  assert.throws(() => buildPlan({ zones: ["Invalid/Zone"] }));
  assert.throws(() => buildPlan({ calls: [{ id: "bad", timezone: "UTC", weekday: 1, time: "25:00" }] }));
  assert.throws(() => buildPlan({ calls: [DEFAULT_CALLS[0], DEFAULT_CALLS[0]] }));
  assert.throws(() => buildPlan({ days: 0 }));
  console.log("Notification schedule planner: all assertions passed");
}
if (require.main === module) {
  if (process.argv[2] === "--self-test") selfTest();
  else console.log(JSON.stringify(buildPlan(process.argv[2] ? JSON.parse(process.argv[2]) : undefined), null, 2));
}
module.exports = { buildPlan };
