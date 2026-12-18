"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  JOURNEY_TASK_COUNT_V1, parseJourneyProgressV1, nextJourneyReminderAtV1,
  journeyReminderPayloadV1, retryJourneyDelayMsV1, createJourneyRemindersV1
} = require("../journey-reminders-v1");

// Adaptador UTC mínimo para probar la política de fechas sin una base de datos.
class TestDateTime {
  constructor(date) { this.date = new Date(date); this.isValid = true; }
  static now() { return new TestDateTime(Date.now()); }
  static fromJSDate(date) { return new TestDateTime(date); }
  setZone() { return this; }
  plus({ days }) { this.date.setUTCDate(this.date.getUTCDate() + days); return this; }
  startOf() { this.date.setUTCHours(0, 0, 0, 0); return this; }
  set({ hour, minute, second, millisecond }) {
    this.date.setUTCHours(hour, minute, second, millisecond); return this;
  }
  toUTC() { return this; }
  toJSDate() { return this.date; }
}

test("valida el contador y rechaza valores fuera del recorrido", () => {
  assert.equal(JOURNEY_TASK_COUNT_V1, 11);
  assert.deepEqual(parseJourneyProgressV1({userId:" abc ",completed:0,started:true}),
    {userId:"abc",completed:0,started:true});
  for (const value of [-1, 12, 1.5, "2", null]) {
    assert.throws(() => parseJourneyProgressV1({userId:"abc",completed:value}), {status:400});
  }
  assert.throws(() => parseJourneyProgressV1({userId:"",completed:1}), {status:400});
});

test("programa el siguiente día a la hora elegida o a las 07:00", () => {
  const now = new Date("2026-12-18T18:45:00Z");
  assert.equal(nextJourneyReminderAtV1(TestDateTime, now, "UTC", "09:30").toISOString(),
    "2026-12-19T09:30:00.000Z");
  assert.equal(nextJourneyReminderAtV1(TestDateTime, now, "UTC", "99:00").toISOString(),
    "2026-12-19T07:00:00.000Z");
});

test("el aviso abre el recorrido y tiene identidad estable", () => {
  const payload = journeyReminderPayloadV1(42);
  assert.equal(payload.kind, "journey");
  assert.equal(payload.url, "/#nu-notice=journey");
  assert.equal(payload.tag, journeyReminderPayloadV1(42).tag);
  assert.notEqual(payload.tag, journeyReminderPayloadV1(43).tag);
  assert.equal(retryJourneyDelayMsV1(1), 60000);
  assert.equal(retryJourneyDelayMsV1(20), 3600000);
});

function fixture(pushConfigured = false) {
  let state = null;
  const queries = [];
  const client = {
    async query(sql, args) {
      queries.push(sql);
      if (sql.startsWith("SELECT timezone")) return {rowCount:1,rows:[{timezone:"UTC",notification_time:"07:00"}]};
      if (sql.startsWith("SELECT * FROM journey_reminder_states")) return {rows:state?[{...state}]:[]};
      if (sql.startsWith("INSERT INTO journey_reminder_states")) {
        state={completed_tasks:args[1],revision:1,next_reminder_at:args[2]};
        return {rows:[{...state}]};
      }
      if (sql.startsWith("UPDATE journey_reminder_states SET completed_tasks")) {
        state={...state,completed_tasks:args[1],revision:state.revision+1,next_reminder_at:args[2]};
        return {rows:[{...state}]};
      }
      if (sql.startsWith("UPDATE journey_reminder_deliveries")) return {rowCount:1,rows:[]};
      if (sql.startsWith("SELECT 1 FROM push_subscriptions")) return {rowCount:0,rows:[]};
      if (sql.startsWith("UPDATE journey_reminder_states SET next_reminder_at")) {
        state.next_reminder_at=args[1]; return {rowCount:1,rows:[]};
      }
      throw Error("Consulta inesperada: "+sql);
    }
  };
  const service=createJourneyRemindersV1({
    pool:{},withTransaction:fn=>fn(client),DateTime:TestDateTime,
    webpush:{},isPushConfigured:()=>pushConfigured,classifyPushError:()=>({kind:"retryable"})
  });
  return {service,queries,getState:()=>state,setDue:()=>{state.next_reminder_at=new Date(0)}};
}

test("sólo inicia al abrir o avanzar y nunca retrocede con un dispositivo atrasado", async () => {
  const f=fixture();
  assert.deepEqual(await f.service.syncProgress({userId:"u",completed:0}), {completed:0,remindNow:false});
  assert.equal(f.getState(),null);
  await f.service.syncProgress({userId:"u",completed:0,started:true});
  await f.service.syncProgress({userId:"u",completed:3});
  assert.equal((await f.service.syncProgress({userId:"u",completed:1})).completed,3);
  assert.equal(f.getState().revision,2);
  await f.service.syncProgress({userId:"u",completed:11});
  assert.equal(f.getState().next_reminder_at,null);
  assert.ok(f.queries.some(q=>q.includes("status = 'cancelled'")));
});

test("sin push disponible muestra un aviso interno una sola vez al vencer", async () => {
  const f=fixture();
  await f.service.syncProgress({userId:"u",completed:2,started:true});
  f.setDue();
  assert.equal((await f.service.syncProgress({userId:"u",completed:2})).remindNow,true);
  assert.equal((await f.service.syncProgress({userId:"u",completed:2})).remindNow,false);
});
