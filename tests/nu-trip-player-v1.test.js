const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"../nu-trip-player-v1.js"),"utf8");
function setup(){
 class Element {
  constructor(){this.attrs={};this.listeners={};this.hidden=false;this.children=[];this.isConnected=true;this.textContent="";this.value="0"}
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(k,fn){this.listeners[k]=fn}
  replaceChildren(...children){this.children=children}
 }
 const parts=Object.fromEntries(["[data-trip-frame]",".nu-trip-screen","[data-trip-controls]","[data-trip-status]","[data-trip-toggle]","[data-trip-mute]","[data-trip-full]","[data-trip-seek]","[data-trip-elapsed]","[data-trip-duration]"].map(k=>[k,new Element()]));
 const host=new Element();host.querySelector=k=>parts[k];host.requestFullscreen=()=>{host.fullscreen=true};
 let player;
 class Player {
  constructor(frame,options){this.options=options;this.state=2;this.muted=false;this.current=0;this.duration=125;this.destroyed=false;player=this}
  getDuration(){return this.duration}getCurrentTime(){return this.current}getPlayerState(){return this.state}
  isMuted(){return this.muted}mute(){this.muted=true}unMute(){this.muted=false}
  playVideo(){this.state=1}pauseVideo(){this.state=2}seekTo(n){this.current=n}destroy(){this.destroyed=true}
 }
 const root={YT:{Player},location:{origin:"https://example.test"}};
 const document={createElement:()=>new Element()};
 const timers=new Set();
 const context={window:root,document,setInterval:fn=>{timers.add(fn);return fn},clearInterval:fn=>timers.delete(fn),setTimeout,clearTimeout};
 vm.runInNewContext(source,context);
 return {api:root.NuTripPlayer,host,parts,get player(){return player},timers};
}
test("controls play, pause, seek, mute and release the player",async()=>{
 const h=setup();h.api.mount(h.host,{id:"6W0__X2f3Uw",title:"Madrid"});await Promise.resolve();
 const p=h.player;assert.equal(p.options.host,"https://www.youtube-nocookie.com");assert.equal(p.options.playerVars.controls,0);
 p.options.events.onReady({target:p});assert.equal(h.parts["[data-trip-controls]"].hidden,false);
 p.options.events.onStateChange({data:1});assert.equal(h.timers.size,1);
 h.parts["[data-trip-toggle]"].onclick();assert.equal(p.state,2);
 h.parts["[data-trip-mute]"].onclick();assert.equal(p.muted,true);
 const seek=h.parts["[data-trip-seek]"];seek.value="62";seek.listeners.input();seek.listeners.change();assert.equal(p.current,62);
 h.parts["[data-trip-full]"].onclick();assert.equal(h.host.fullscreen,true);
 h.api.destroy();assert.equal(p.destroyed,true);assert.equal(h.timers.size,0);
 assert.equal(h.api.time(3661),"1:01:01");
});
test("API errors fall back to native YouTube controls",async()=>{
 const h=setup();h.api.mount(h.host,{id:"WXxDOVNx0qc",title:"Primavera"});await Promise.resolve();
 h.player.options.events.onError();
 assert.equal(h.parts["[data-trip-controls]"].hidden,true);
 assert.match(h.parts[".nu-trip-screen"].children[0].src,/youtube-nocookie.com\/embed\/WXxDOVNx0qc/);
 h.api.destroy();
});
test("navigation cancels pending player creation",async()=>{
 const h=setup();h.api.mount(h.host,{id:"6W0__X2f3Uw",title:"Madrid"});h.api.destroy();await Promise.resolve();
 assert.equal(h.player,undefined);
});
