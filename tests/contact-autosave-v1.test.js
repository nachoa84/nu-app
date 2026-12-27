"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"../nu-editorial-v15.js"),"utf8");
function harness(store=new Map(),user="a"){
 let fail=false;
 const input={value:""},renders=[],messages=[];
 const context={
  progressKey:()=>user?"nu-editorial-progress-v1:"+encodeURIComponent(user):null,
  localStorage:{getItem:key=>store.get(key)??null,setItem:(key,value)=>{if(fail)throw Error("quota");store.set(key,value)}},
  $:id=>id==="v15Name"?input:null,tool:v=>renders.push(v),toast:msg=>messages.push(msg)
 };
 const start=source.indexOf("let noteSaveWarned=false;"),end=source.indexOf("function fitGoalNote(");
 assert.ok(start>=0&&end>start);
 vm.runInNewContext("let data={contacts:[],contactDraft:''};"+source.slice(start,end)+"Object.assign(data,loadContactState());globalThis.api={setContactDraft,addContact,removeContact,loadContactState,state:()=>JSON.parse(JSON.stringify(data)),reload:()=>{data=loadContactState();noteSaveWarned=false}};",context);
 return {...context.api,store,input,renders,messages,fail:()=>fail=true,switchUser:id=>{user=id;context.api.reload()}};
}
test("a partially typed contact survives closing and reopening the app",()=>{
 const h=harness();h.setContactDraft("María José");
 const again=harness(h.store);assert.equal(again.state().contactDraft,"María José");
 assert.equal(again.state().contacts.length,0);
});
test("adding and removing contacts persists immediately and clears the added draft",()=>{
 const h=harness();h.input.value=" Ana ";h.setContactDraft(h.input.value);h.addContact();
 assert.equal(h.state().contactDraft,"");
 h.input.value="Carlos";h.addContact();
 assert.deepEqual(h.renders,["contacts","contacts"]);
 const next=harness(h.store);assert.deepEqual(Array.from(next.state().contacts),["Ana","Carlos"]);
 next.removeContact(0);
 const again=harness(h.store);assert.deepEqual(Array.from(again.state().contacts),["Carlos"]);
 again.removeContact(0);assert.equal(harness(h.store).state().contacts.length,0);
});
test("notes and contacts belong to the correct profile and anonymous changes are not stored",()=>{
 const h=harness();h.input.value="Contacto A";h.addContact();h.setContactDraft("Pendiente A");
 h.switchUser("b");assert.equal(h.state().contacts.length,0);assert.equal(h.state().contactDraft,"");
 h.input.value="Contacto B";h.addContact();
 h.switchUser("");h.input.value="Sin perfil";h.addContact();assert.equal(h.messages.length,1);
 h.switchUser("a");assert.deepEqual(Array.from(h.state().contacts),["Contacto A"]);assert.equal(h.state().contactDraft,"Pendiente A");
 h.switchUser("b");assert.deepEqual(Array.from(h.state().contacts),["Contacto B"]);
});
test("blank names and invalid indexes do not change contacts; failures preserve session data",()=>{
 const h=harness();h.input.value=" ";h.addContact();assert.equal(h.state().contacts.length,0);
 h.input.value="Ana";h.addContact();h.removeContact(-1);h.removeContact(4);assert.equal(h.state().contacts.length,1);
 h.fail();h.input.value="Beto";h.addContact();assert.deepEqual(Array.from(h.state().contacts),["Ana","Beto"]);
 assert.equal(h.messages.length,1);assert.deepEqual(Array.from(harness(h.store).state().contacts),["Ana"]);
});
test("all contact form paths are connected to storage and account change rerenders the old form",()=>{
 assert.match(source,/Object\.assign\(data,loadContactState\(\)\)/);
 assert.match(source,/if\(t\.id==="v15Name"\)\{setContactDraft\(t\.value\);return\}/);
 assert.match(source,/value="'\+esc\(data\.contactDraft\)\+'/);
 assert.match(source,/a==="addcontact"\)\{addContact\(\)\}/);
 assert.match(source,/a==="remove"\)\{removeContact\(Number\(v\)\)\}/);
 assert.match(source,/querySelector\("\[data-v15-field\], #v15Name"\)/);
});
