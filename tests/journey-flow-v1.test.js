"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../nu-editorial-v15.js"), "utf8");
const { setupJourneySliderV1 } = require("../journey-slider-v1.js");

function section(start, end) {
  const a = source.indexOf(start), b = source.indexOf(end, a + start.length);
  assert.ok(a >= 0 && b > a, "No se encontró el bloque " + start);
  return source.slice(a, b);
}
function harness(initial, stage, task) {
  const timers = [], opened = [], root = { innerHTML: "", querySelector: () => null };
  const view = { classList: { contains: () => true } };
  const message = { value: "¡Hola! Puedo invitar el [día de invitaciones]. ¿Qué día te queda bien para una posible presentación?",
    dataset: { inviteDay: "[día de invitaciones]", presentationQuestion: "¿Qué día te queda bien para una posible presentación?" } };
  const share = { disabled: true };
  const context = {
    $: id => id === "nuJourney" ? root : id === "view-recorrido" ? view : id === "v15SponsorMessage" ? message : null,
    document: { querySelector: () => share },
    esc: String, icon: x => "[" + x + "]", statusIcon: x => "[" + x + "]",
    top: () => "", colors: ["#fff"], saveProgress: () => {}, home: () => {},
    journey: n => opened.push("journey:" + n),
    openLesson: a => opened.push(a),
    window: { matchMedia: () => ({ matches: false }), setTimeout: fn => timers.push(fn), scrollTo: () => {} },
    initial, stage, task,
    practice: {
      invite: { draft: true, example: "Invitación" },
      presentation: { draft: true, secondTitle: "Mensaje a mi invitado", second: "Hola" }
    },
    names: {}, data: { fields: {} }, invitationReport: "Mensaje",
    go: () => {}, shortLesson: () => "", training: () => "", shareControls: id => id,
    journeyLockGlyph: () => "", setupJourneySliderV1: () => {},
    round: (action, icon, label) => '<button data-v15="' + action + '" aria-label="' + label + '">' + icon + '</button>'
  };
  vm.runInNewContext(
    section("const days=[", "const names=") +
    section("const total=", "const progressKey=") +
    "let completed=initial,day=stage,guidedTask={day:stage,index:task},returnTo='day';" +
    section("function detail(){", "// Practical learning cards") +
    section("function sponsorDayLabel(", "async function copyMessage(") +
    section("function messageExample(", "function finishJourneyTask(") +
    section("function finishJourneyTask(", "function video(") +
    "globalThis.api={detail,tool,sponsor,finishJourneyTask,sponsorDayLabel,sponsorReady,updateSponsorMessage,state:()=>({completed,day,guidedTask}),advance:()=>timers.shift()(),select:(d,i)=>{day=d;guidedTask={day:d,index:i}},setDate:(field,d)=>{data.fields[field]=d;updateSponsorMessage(field)}};",
    Object.assign(context, { timers })
  );
  const status = { textContent: "" }, classes = new Set();
  const finish = { querySelector: () => status, classList: { add: c => classes.add(c) } };
  const button = { isConnected: true, setAttribute: () => {}, closest: s =>
    s === ".v15-task-finish" ? finish : { classList: { remove: () => {}, add: () => {} }, style: { setProperty: () => {} } } };
  return { ...context.api, root, timers, opened, button, status, classes, message, share };
}

test("la coordinación aparece entre las tareas después de contar la historia", () => {
  const h = harness(2, 1, 0);
  h.detail();
  const html = h.root.innerHTML;
  assert.ok(html.indexOf("step:0") < html.indexOf('data-v15="sponsor"'));
  assert.ok(html.indexOf('data-v15="sponsor"') < html.indexOf("step:1"));
  assert.match(html, /data-v15="step:1"[^>]*disabled/);
  assert.doesNotMatch(html, /id="v15SponsorMessage"/);
  h.sponsor();
  assert.match(h.root.innerHTML, /Con tu historia lista/);
  assert.match(h.root.innerHTML, /Día para invitar/);
  assert.match(h.root.innerHTML, /Posible presentación/);
  assert.match(h.root.innerHTML, /data-v15="sharetext:v15SponsorMessage"/);
  h.finishJourneyTask(0, h.button);
  assert.equal(h.state().completed, 3);
  h.advance();
  assert.deepEqual(h.opened, []);
  assert.match(h.root.innerHTML, /v15-step-done/);
  assert.doesNotMatch(h.root.innerHTML, /data-v15="step:1"[^>]*disabled/);
  h.select(1, 1);
  h.finishJourneyTask(1, h.button);
  assert.equal(h.state().completed, 4);
  assert.equal(h.status.textContent, "Etapa completada");
  h.finishJourneyTask(1, h.button);
  assert.equal(h.state().completed, 4);
  h.advance();
  assert.deepEqual(h.opened, ["presentation"]);
  const review = harness(4, 1, 0);
  review.detail();
  assert.equal((review.root.innerHTML.match(/v15-step-done/g) || []).length, 2);
  assert.doesNotMatch(review.root.innerHTML, /v15-day-next|Siguiente etapa/);
});

test("la coordinación prepara invitaciones y una presentación opcional", () => {
  const h = harness(4, 1, 0);
  h.sponsor();
  assert.match(h.root.innerHTML, /¿Qué día te queda bien para una posible presentación/);
  assert.match(h.root.innerHTML, /button disabled[^>]*sharetext:v15SponsorMessage/);
  h.setDate("sponsorInviteDate", "2026-12-23");
  assert.match(h.message.value, /miércoles 23 de diciembre de 2026/);
  assert.equal(h.share.disabled, false);
  h.setDate("sponsorDate", "2026-12-24");
  assert.match(h.message.value, /posible presentación para el jueves 24 de diciembre de 2026/);
  h.setDate("sponsorDate", "");
  assert.match(h.message.value, /¿Qué día te queda bien para una posible presentación/);
  h.setDate("sponsorInviteDate", "");
  assert.equal(h.share.disabled, true);
  h.select(2, 0);
  h.detail();
  assert.doesNotMatch(h.root.innerHTML, /data-v15="sponsor"/);
  h.tool("invite");
  assert.doesNotMatch(h.root.innerHTML, /v15SponsorMessage/);
  h.tool("presentation");
  assert.doesNotMatch(h.root.innerHTML, /Mensaje a mi patrocinadora|v15SponsorMessage/);
});

test("el candado confirma una sola vez y cancela un arrastre incompleto", () => {
  const handlers = {}, attrs = {}, styles = {};
  let captured = null, count = 0;
  const track = { clientWidth: 216, style: { setProperty: (k,v) => styles[k]=v },
    classList: { add: () => {}, remove: () => {} } };
  const thumb = { offsetWidth: 44, closest: () => track,
    setAttribute: (k,v) => attrs[k]=v, addEventListener: (k,fn) => handlers[k]=fn,
    setPointerCapture: id => captured=id, hasPointerCapture: id => captured===id,
    releasePointerCapture: () => captured=null };
  setupJourneySliderV1({ querySelector: () => thumb }, 0, () => count++);
  handlers.pointerdown({isPrimary:true,button:0,pointerId:1,clientX:20});
  handlers.pointerup({pointerId:1,clientX:70});
  assert.equal(count, 0);
  handlers.pointerdown({isPrimary:true,button:0,pointerId:2,clientX:20});
  handlers.pointerup({pointerId:2,clientX:190});
  assert.equal(count, 1);
  handlers.keydown({key:"Enter",preventDefault:()=>{}});
  assert.equal(count, 1);
  assert.equal(attrs["aria-valuenow"], "100");
});
