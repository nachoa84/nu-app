"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"../nu-editorial-v15.js"),"utf8");
function harness(store=new Map()){
 let user="a",fail=false;
 const context={progressKey:()=>user?"nu-editorial-progress-v1:"+encodeURIComponent(user):null,localStorage:{
  getItem:key=>store.get(key)??null,
  setItem:(key,value)=>{if(fail)throw Error("quota");store.set(key,value)}
 }};
 const start=source.indexOf("const goalKeys="),end=source.indexOf("function fitGoalNote(");
 assert.ok(start>=0&&end>start);
 vm.runInNewContext(source.slice(start,end)+"globalThis.api={loadNotes,saveNote,keys:[...noteKeys]};",context);
 return {store,...context.api,setUser:id=>user=id,fail:()=>fail=true};
}
test("preserves previously saved goals and edits only the chosen note",()=>{
 const h=harness(new Map([["nu-editorial-progress-v1:a:goals-v1",JSON.stringify({goal0:"Meta anterior",goal1:"Motivo"})]]));
 assert.equal(h.loadNotes().goal0,"Meta anterior");
 assert.equal(h.saveNote("goal0","Meta nueva"),true);
 assert.equal(h.saveNote("story","Mi historia"),true);
 assert.equal(h.loadNotes().goal1,"Motivo");
 const next=harness(h.store);
 assert.equal(next.loadNotes().goal0,"Meta nueva");
 assert.equal(next.loadNotes().story,"Mi historia");
});
test("persists all editable text fields including an explicitly cleared note",()=>{
 const h=harness();
 for(const key of h.keys)assert.equal(h.saveNote(key,"Texto "+key),true);
 assert.equal(h.saveNote("invite",""),true);
 const next=harness(h.store);
 for(const key of h.keys)assert.equal(next.loadNotes()[key],key==="invite"?"":"Texto "+key);
});
test("isolates user profiles, and does not write anonymous or unrecognized fields",()=>{
 const h=harness();
 h.saveNote("story","Solo A");
 h.setUser("b");
 assert.equal(h.loadNotes().story,undefined);
 h.saveNote("story","Solo B");
 h.setUser("");
 assert.equal(h.saveNote("story","Anónimo"),false);
 assert.equal(h.loadNotes().story,undefined);
 h.setUser("a");
 assert.equal(h.loadNotes().story,"Solo A");
 assert.equal(h.saveNote("__proto__","not allowed"),false);
 h.setUser("b");
 assert.equal(h.loadNotes().story,"Solo B");
});
test("preserves separate edits from multiple app instances and reports failed writes",()=>{
 const h=harness(),other=harness(h.store);
 h.saveNote("invite","Uno");
 other.saveNote("follow","Dos");
 assert.equal(h.loadNotes().invite,"Uno");
 assert.equal(h.loadNotes().follow,"Dos");
 h.fail();
 assert.equal(h.saveNote("follow","No guardado"),false);
 assert.equal(h.loadNotes().follow,"Dos");
});
test("connects input edits with note storage, and keeps PWA asset versions aligned",()=>{
 assert.match(source,/Object\.assign\(data\.fields,loadNotes\(\)\)/);
 assert.match(source,/const saved=saveNote\(id,t\.value\)/);
 assert.match(source,/if\(!t\.isConnected\)return/);
 const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
 const sw=fs.readFileSync(path.join(__dirname,"../service-worker.js"),"utf8");
 const match=html.match(/nu-editorial-v15\.js\?v=([^"]+)/);
 assert.ok(match);
 assert.ok(sw.includes("nu-editorial-v15.js?v="+match[1]));
});
