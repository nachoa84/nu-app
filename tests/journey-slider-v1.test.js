"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {setupJourneySliderV1} = require("../journey-slider-v1");

function fixture() {
  const handlers = {}, classes = new Set(), values = {}, calls = [];
  const track = {
    clientWidth:300,
    style:{setProperty:(key,value)=>{values[key]=value}},
    classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)}
  };
  let captured = null;
  const thumb = {
    offsetWidth:50, closest:()=>track,
    setAttribute:(k,v)=>{values[k]=v},
    addEventListener:(name,fn)=>{handlers[name]=fn},
    setPointerCapture:id=>{captured=id},
    hasPointerCapture:id=>captured===id,
    releasePointerCapture:()=>{captured=null}
  };
  setupJourneySliderV1({querySelector:()=>thumb},2,(...args)=>calls.push(args));
  const event=(name,extra={})=>handlers[name]({pointerId:1,isPrimary:true,button:0,clientX:25,
    preventDefault(){},...extra});
  return {event,values,classes,calls,thumb};
}

test("un deslizamiento parcial vuelve al inicio",()=>{
  const f=fixture();
  f.event("pointerdown");f.event("pointermove",{clientX:100});f.event("pointerup",{clientX:100});
  assert.equal(f.values["aria-valuenow"],"0");assert.equal(f.calls.length,0);
  assert.equal(f.classes.has("is-dragging"),false);
});

test("completar al deslizar al extremo y una sola vez",()=>{
  const f=fixture();
  f.event("pointerdown");f.event("pointerup",{clientX:263});
  f.event("click",{detail:1});f.event("keydown",{key:"Enter"});
  assert.equal(f.calls.length,1);assert.deepEqual(f.calls[0],[2,f.thumb]);
  assert.equal(f.values["aria-valuenow"],"100");
});

test("cancelar el gesto no completa la tarea",()=>{
  const f=fixture();
  f.event("pointerdown");f.event("pointermove",{clientX:260});f.event("pointercancel");
  f.event("pointerup",{clientX:270});
  assert.equal(f.values["aria-valuenow"],"0");assert.equal(f.calls.length,0);
});

test("teclado y tecnologías de asistencia pueden completar",()=>{
  const f=fixture();
  for(let i=0;i<10;i++)f.event("keydown",{key:"ArrowRight"});
  assert.equal(f.calls.length,1);
  const g=fixture();g.event("click",{detail:0});assert.equal(g.calls.length,1);
});
