const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../mindset-daily-v1.js'), 'utf8');
function harness(day) {
  const events = {}, windowEvents = {}, audioEvents = {};
  let html = '', audio;
  const element = {style:{setProperty(){}}, querySelector(){return null}, querySelectorAll(){return []}, replaceChildren(){}, focus(){}, set outerHTML(value){html=value}};
  const document = {visibilityState:'visible', getElementById(){return element}, querySelector(){return {focus(){}}}, addEventListener(name,fn){events[name]=fn}};
  const window = {scrollTo(){}, addEventListener(name,fn){windowEvents[name]=fn}};
  class AudioMock {
    constructor(){ audio=this; this.currentTime=0; this.duration=NaN; this.pauses=0; this.plays=0; }
    addEventListener(name,fn){audioEvents[name]=fn}
    play(){this.plays++; return Promise.resolve()}
    pause(){this.pauses++}
  }
  class MockDate extends Date { constructor(){super(Date.UTC(2026,11,day,12))} }
  vm.runInNewContext(source,{window,document,Audio:AudioMock,Date:MockDate,localStorage:{getItem(){return null},setItem(){}},setInterval(){},requestAnimationFrame(){}});
  return {audio,events,windowEvents,audioEvents,get html(){return html}, click(selector){events.click({target:{closest(query){return query===selector ? {} : null}}})}};
}
test('three consecutive days use the three supplied recordings', () => {
  const titles = new Set(), sources = new Set();
  for (let day=26;day<29;day++) {
    const h = harness(day);
    assert.match(h.html, /Maite Issa/);
    const title = h.html.match(/<strong>(.*?)<\/strong>/)[1];
    titles.add(title); sources.add(h.audio.src);
    assert.ok(fs.existsSync(path.join(__dirname, '..', h.audio.src)));
  }
  assert.equal(titles.size,3); assert.equal(sources.size,3);
});
test('play, pause, speed, seek and end use the audio element', () => {
  const h=harness(26);
  h.click('#nuMindsetHome [data-nmd-play]'); assert.equal(h.audio.plays,1); assert.match(h.html,/Pausar audio/);
  h.click('#nuMindsetHome [data-nmd-speed]'); assert.equal(h.audio.playbackRate,1.25);
  h.events.input({target:{matches:()=>true,value:'42'}}); assert.equal(h.audio.currentTime,42);
  h.click('#nuMindsetHome [data-nmd-play]'); assert.equal(h.audio.pauses,1); assert.match(h.html,/Escuchar audio/);
  h.click('#nuMindsetHome [data-nmd-play]'); h.audioEvents.ended(); assert.match(h.html,/Escuchar audio/);
});
test('leaving the player stops and resets playback', () => {
  const h=harness(26);
  h.windowEvents['nu-main-view-change']({detail:{view:'mindset'}});
  h.click('#nuMindsetHome [data-nmd-play]'); h.audio.currentTime=30;
  h.windowEvents['nu-main-view-change']({detail:{view:'perfil'}}); assert.equal(h.audio.currentTime,0); assert.equal(h.audio.pauses,1);
});
