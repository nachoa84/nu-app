"use strict";

// El candado se mueve con el puntero. El teclado y las tecnologías de
// asistencia también pueden completar la acción.
function setupJourneySliderV1(root,index,onComplete){
 const thumb=root.querySelector('[data-journey-slide]');
 const track=thumb?.closest(".v15-unlock-track");if(!thumb||!track)return;
 let pointer=null,startX=0,position=0,startPosition=0,finished=false;
 const setPosition=value=>{
  position=Math.max(0,Math.min(1,value));
  track.style.setProperty("--slide-progress",String(position));
  thumb.setAttribute("aria-valuenow",String(Math.round(position*100)));
 };
 const unlock=()=>{
  if(finished)return;
  finished=true;pointer=null;setPosition(1);onComplete(index,thumb);
 };
 const reset=()=>{track.classList.remove("is-dragging");setPosition(0)};
 thumb.addEventListener("pointerdown",e=>{
  if(finished||pointer!==null||!e.isPrimary||e.button!==0)return;
  pointer=e.pointerId;startX=e.clientX;startPosition=position;
  track.classList.add("is-dragging");thumb.setPointerCapture(e.pointerId);
 });
 thumb.addEventListener("pointermove",e=>{
  if(e.pointerId!==pointer)return;
  const travel=Math.max(1,track.clientWidth-thumb.offsetWidth-12);
  setPosition(startPosition+(e.clientX-startX)/travel);
 });
 thumb.addEventListener("pointerup",e=>{
  if(e.pointerId!==pointer)return;
  if(Number.isFinite(e.clientX)){
   const travel=Math.max(1,track.clientWidth-thumb.offsetWidth-12);
   setPosition(startPosition+(e.clientX-startX)/travel);
  }
  pointer=null;
  if(thumb.hasPointerCapture(e.pointerId))thumb.releasePointerCapture(e.pointerId);
  if(position>=0.92)unlock();else reset();
 });
 const cancel=()=>{if(pointer===null)return;pointer=null;reset()};
 thumb.addEventListener("pointercancel",cancel);
 thumb.addEventListener("lostpointercapture",cancel);
 thumb.addEventListener("keydown",e=>{
  if(finished)return;
  if(e.key==="Enter"||e.key===" "){e.preventDefault();unlock();return}
  const delta={ArrowRight:0.1,ArrowUp:0.1,ArrowLeft:-0.1,ArrowDown:-0.1}[e.key];
  if(delta!==undefined||e.key==="Home"||e.key==="End"){
   e.preventDefault();setPosition(e.key==="Home"?0:e.key==="End"?1:position+delta);
   if(position>=0.999)unlock();
  }
 });
 thumb.addEventListener("click",e=>{e.preventDefault();if(e.detail===0&&!finished)unlock()});
}

if(typeof module==="object"&&module.exports)module.exports={setupJourneySliderV1};
else globalThis.setupJourneySliderV1=setupJourneySliderV1;
