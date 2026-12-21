"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {CONTENT,localParts,shiftDate,calendarPosition,reminderDue,contentRoute} = require("../content-calendar-v1");
const {notificationDestination,safeCallUrl} = require("../notification-visual-v1");

test("cada colección tiene una duración válida", () => {
  assert.equal(Object.keys(CONTENT).length,16);
  for (const [,days] of Object.values(CONTENT)) assert.ok(Number.isInteger(days) && days>0);
});
test("las fechas y las 7 se calculan en la zona del usuario", () => {
  const now=Date.parse("2026-12-21T10:00:00Z");
  assert.deepEqual(localParts(now,"America/Argentina/Buenos_Aires"),{date:"2026-12-21",minutes:420});
  assert.equal(localParts(now,"Europe/Madrid").minutes,660);
  assert.equal(localParts(now,"invalid").minutes,600);
});
test("el calendario avanza por fechas locales y conserva el acceso tras la vuelta", () => {
  assert.deepEqual(calendarPosition("2026-12-21","2026-12-21",10),{day:1,allAvailable:false});
  assert.deepEqual(calendarPosition("2026-12-21","2026-12-26",10),{day:6,allAvailable:false});
  assert.deepEqual(calendarPosition("2026-12-21","2026-12-30",10),{day:10,allAvailable:true});
  assert.deepEqual(calendarPosition("2026-12-21","2026-12-31",10),{day:1,allAvailable:true});
  assert.equal(shiftDate("2028-03-01",-1),"2028-02-29");
});
test("el tercer aviso recuerda y una apertura reinicia el conteo", () => {
  assert.equal(reminderDue([{date:"2026-12-21",opened:false},{date:"2026-12-22",opened:false}],"2026-12-23"),true);
  assert.equal(reminderDue([{date:"2026-12-21",opened:false},{date:"2026-12-22",opened:true}],"2026-12-23"),false);
  assert.equal(reminderDue([{date:"2026-12-21",opened:false}],"2026-12-23"),false);
  const prior=Array.from({length:5},(_,i)=>({date:shiftDate("2026-12-26",-i-1),opened:false}));
  assert.equal(reminderDue(prior,"2026-12-26"),true);
});
test("el destino del aviso conserva contenido, día y recibo", () => {
  const route=contentRoute("collagen/es",4,"123");
  assert.equal(notificationDestination({kind:"content",url:route}),route);
  assert.deepEqual(JSON.parse(decodeURIComponent(route.slice("/#nu-content=".length))),
    {id:"collagen/es",day:4,receipt:"123"});
  assert.equal(safeCallUrl("https://meet.google.com/abc"),"https://meet.google.com/abc");
  assert.equal(safeCallUrl("https://evil.example/"),"");
});
