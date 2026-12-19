const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync(__dirname + "/../mindset-daily-v1.js", "utf8");

function harness(hasSpeech = true) {
  const events = {}, windowEvents = {}, spoken = [];
  let html = "", library = null, cancels = 0;
  const root = {
    get outerHTML() { return html; },
    set outerHTML(value) {
      html = value;
      library = value.includes('class="nmd-library"') ? {open:false} : null;
    },
    querySelector() { return library; }
  };
  const document = {
    visibilityState:"visible",
    getElementById() { return root; },
    querySelector(s) { return s.endsWith(".nmd-library") ? library : {focus(){}}; },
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
  function click(attr, value) {
    const b = {
      dataset:{nmdPlay:String(value), nmdSelect:String(value)},
      hasAttribute: key => key === attr
    };
    events.click({target:{closest:() => b}});
  }
  return {window, spoken, click, get html(){return html}, get library(){return library},
    get cancels(){return cancels}, leave(){windowEvents["nu-main-view-change"]({detail:{view:"perfil"}})}};
}
test("daily card starts, pauses, resumes and finishes device speech", () => {
  const h = harness();
  assert.match(h.html, /Mindset del día/);
  const id = Number(h.html.match(/data-nmd-play="(\d+)"/)[1]);
  h.click("data-nmd-play", id);
  assert.equal(h.spoken.length, 1);
  assert.equal(h.spoken[0].voice.lang, "es-AR");
  assert.match(h.html, /Pausar /);
  h.click("data-nmd-play", id);
  assert.equal(h.cancels, 1);
  assert.match(h.html, /Escuchar /);
  h.click("data-nmd-play", id);
  h.spoken.at(-1).onend();
  assert.equal(h.spoken.length, 3);
  h.leave();
  assert.doesNotMatch(h.html, /Pausar /);
});
test("library expands and closes even when open", () => {
  const h = harness();
  h.click("data-nmd-expand");
  assert.equal((h.html.match(/data-nmd-select=/g)||[]).length, 30);
  h.library.open = true;
  h.click("data-nmd-select", 2);
  assert.match(h.html, /Escuchar este audio/);
  assert.equal(h.library.open, true);
  h.click("data-nmd-expand");
  assert.doesNotMatch(h.html, /nmd-library/);
});
test("readable fallback without speech support", () => {
  const h = harness(false);
  h.click("data-nmd-play", 0);
  assert.match(h.html, /no ofrece lectura por voz/);
  assert.match(h.html, /Para reflexionar/);
});
