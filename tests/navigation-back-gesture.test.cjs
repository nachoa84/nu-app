const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const handlers = {};
const on = (where, type, fn) => ((handlers[where + ':' + type] ||= []).push(fn));
const emit = (where, type, event = {}) => (handlers[where + ':' + type] || []).forEach(fn => fn(event));
let active = 'misrutinas';
const body = {classList: {contains: name => name === 'nu-routines-tab' && active === 'misrutinas'}};
const buttons = {
  'product-content': {click() { navigate(origin); }},
  europa: {click() { navigate('misrutinas'); }},
  suplementos: {click() { navigate('misrutinas'); }}
};
let origin = 'europa';
for (const button of Object.values(buttons)) Object.assign(button, {disabled:false,hidden:false,getClientRects:()=>[{}]});
const doc = {
  body,
  querySelector(selector) { if (selector === '.view.active') return {querySelectorAll(sel) {
    const match = active === 'product-content' ? sel === '.npc-back' : active === 'europa' ? sel === '#europeBackBtn' : active === 'suplementos' && sel === '#supplementsBackBtn';
    return match ? [buttons[active]] : [];
  }}; return null; },
  querySelectorAll: () => [], getElementById: () => null,
  addEventListener: (type, fn) => on('doc', type, fn)
};
const history = {
  state:null, entries:[null], index:0,
  replaceState(state) {this.state=state; this.entries[this.index]=state},
  pushState(state) {this.state=state; this.entries=this.entries.slice(0,this.index+1);this.entries.push(state);this.index++},
  back() {assert.ok(this.index>0,'back must not leave the app');this.state=this.entries[--this.index];emit('win','popstate',{state:this.state})}
};
const win = {history, addEventListener:(type,fn)=>on('win',type,fn)};
function navigate(view) {active=view; emit('win','nu-main-view-change',{detail:{view}})}
let time = 10000;
const ctx = {window:win, document:doc, history, location:{href:'https://example.test/'}, getComputedStyle:()=>({visibility:'visible'}), activateMainView:navigate, Date:{now:()=>time}, Event};
vm.runInNewContext(fs.readFileSync('navigation-back-gesture-v1.js','utf8'),ctx);
function back() { history.back(); }
emit('doc','pointerdown');
assert.equal(history.state.nuAppNavigationGuard,'inside');
navigate('europa'); origin='europa'; navigate('product-content');
const lengthBeforeBack = history.entries.length;
back(); assert.equal(history.entries.length,lengthBeforeBack,'back must not insert a fresh history entry');
assert.equal(active,'europa'); back(); assert.equal(active,'misrutinas');
navigate('suplementos'); origin='suplementos'; navigate('product-content'); back();
assert.equal(active,'suplementos'); back(); assert.equal(active,'misrutinas');
function swipe() {
  const point = x => ({clientX:x,clientY:40});
  emit('doc','touchstart',{touches:[point(5)],target:{closest:()=>null}});
  const move = {touches:[point(100)],cancelable:true,defaultPrevented:false,preventDefault(){this.defaultPrevented=true}};
  emit('doc','touchmove',move);
  emit('doc','touchend',{changedTouches:[point(120)],cancelable:true,preventDefault(){}});
  time += 600;
}
for (const parent of ['europa','suplementos']) {
  navigate(parent); origin=parent; navigate('product-content');
  swipe(); assert.equal(active,parent);
  swipe(); assert.equal(active,'misrutinas');
}
history.state = {}; emit('doc','pointerdown');
assert.equal(history.state.nuAppNavigationGuard,'inside', 'repairs a lost history boundary');
history.state = {irisFichaViewer:{token:1}}; emit('doc','pointerdown');
assert.ok(history.state.irisFichaViewer, 'does not overwrite a document viewer');
console.log('Navigation paths and history guard passed.');
