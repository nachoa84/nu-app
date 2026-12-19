const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync(__dirname + "/../mindset-daily-v1.js", "utf8");
function harness(hasSpeech = true) {
  const events = {}, windowEvents = {}, spoken = [];
  let html = "", cancels = 0;
  const root = {set outerHTML(value) { html = value; }};
  const document = {
    visibilityState:"visible",
    getElementById() { return root; },
    querySelector() { return {focus(){}}; },
    addEventListener(name, fn) { events[name] = fn; }
  };
  const window = {
    addEventListener(name, fn) { windowEvents[name] = fn; },
    ...(hasSpeech ? {
      SpeechSynthesisUtterance: function(text) { this.text = text; },
      speechSynthesis: {
        getVoices: () => [{lang:"es-AR"}],
        speak: u => spoken.push(u),
        cancel: () => cancels++
      }
    } : {})
  };
  vm.runInNewContext(source, {window, document, Date, setInterval(){}});
  return {spoken, get html(){return html}, get cancels(){return cancels},
    click(){events.click({target:{closest:() => ({})}})},
    leave(){windowEvents["nu-main-view-change"]({detail:{view:"perfil"}})}};
}
test("home contains only a play control and no expandable menu", () => {
  const h = harness();
  assert.match(h.html, /Mindset del día/);
  assert.equal((h.html.match(/<button/g)||[]).length, 1);
  assert.doesNotMatch(h.html, /<details|nmd-expand|biblioteca/i);
});
test("play, pause, resume and stop on navigation", () => {
  const h = harness();
  h.click();
  assert.equal(h.spoken.length, 1);
  assert.equal(h.spoken[0].voice.lang, "es-AR");
  assert.match(h.html, /Pausar audio/);
  h.click();
  assert.equal(h.cancels, 1);
  assert.match(h.html, /Escuchar audio/);
  h.click();
  h.spoken.at(-1).onend();
  assert.equal(h.spoken.length, 3);
  h.leave();
  assert.doesNotMatch(h.html, /Pausar audio/);
});
test("reports missing speech support without expanding", () => {
  const h = harness(false);
  h.click();
  assert.match(h.html, /no ofrece reproducción por voz/);
  assert.doesNotMatch(h.html, /<details|nmd-expand/i);
});
