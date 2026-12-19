const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const read = name => fs.readFileSync(__dirname + "/../" + name, "utf8");

function productHarness() {
  const listeners = {}, win = {}, root = {innerHTML:"", querySelector:()=>({focus(){}})};
  const body = {dataset:{activeView:"hoy"}, classList:{contains:()=>false}};
  const document = {
    body, readyState:"loading",
    addEventListener(t,f){(listeners[t] ||= []).push(f)},
    getElementById(id){return id==="nuProductContent"?root:{textContent:""}},
    querySelector(){return null}, querySelectorAll(){return []}
  };
  const events = {};
  const window = {
    addEventListener(t,f){(events[t] ||= []).push(f)},
    scrollTo(){}, NuRoutineReplayV1:{state:()=>null}
  };
  const context = {
    window, document, console, navigator:{}, 
    activateMainView(view){body.dataset.activeView=view; for(const f of events["nu-main-view-change"]||[])f({detail:{view}})},
    ROUTINE_CATALOG:{"lifepak-5":{title:"LifePak",totalDays:5,category:"supplements"}},
    setActiveRoutineV92(){}, getRoutineState:()=>({currentDay:2}),
    getRoutineDays:()=>({2:{blocks:[{type:"media",mediaType:"image",src:"a.jpg"},{type:"text",content:"oculto"}]}})
  };
  vm.runInNewContext(read("product-content-v1.js"),context);
  async function click(action, card=false) {
    const button = {dataset:{npc:action},closest:()=>({dataset:{routineId:"lifepak-5"}})};
    const target = {closest(s){
      if (card) return s.startsWith(".supplement-routines")?button:null;
      return s.startsWith("#nuProductContent")?button:null;
    }};
    for(const f of listeners.click||[])await f({target,preventDefault(){},stopImmediatePropagation(){}});
  }
  return {window,root,body,click};
}
test("media-only collection has days, gallery, completion and back",async()=>{
  const h=productHarness(); let opened,back=0,completed=0;
  h.window.NuProductContent.openCollection({
    name:"LumiSpa + Boost",totalDays:5,initialDay:2,
    getItems:n=>[{src:n+".jpg",mediaType:"image"}],
    openGallery:(d,i)=>opened=[d,i], onBack:()=>back++,
    canComplete:d=>d===3,onComplete:async()=>completed++
  });
  assert.match(h.root.innerHTML,/Día 2 de 5/);
  assert.doesNotMatch(h.root.innerHTML,/Asesoramiento|Preguntas frecuentes|Documentos/);
  await h.click("step:1");
  assert.match(h.root.innerHTML,/Día 3 de 5/);
  await h.click("media:0"); assert.deepEqual(opened,[3,0]);
  await h.click("collection-complete"); assert.equal(completed,1);
  await h.click("back"); assert.equal(back,1);
});
test("supplements retain access to original progress and exclude text blocks",async()=>{
  const h=productHarness();h.body.dataset.activeView="suplementos";
  await h.click("",true);
  assert.match(h.root.innerHTML,/LifePak/);
  assert.match(h.root.innerHTML,/1 materiales/);
  assert.doesNotMatch(h.root.innerHTML,/oculto/);
  await h.click("collection-progress");
  assert.equal(h.body.dataset.activeView,"rutina");
});
test("localized collections and loading states",async()=>{
  const h=productHarness();
  h.window.NuProductContent.openCollection({name:"Colagénio",lang:"pt",totalDays:7,getItems:()=>null});
  assert.match(h.root.innerHTML,/Dia 1 de 7/);
  assert.match(h.root.innerHTML,/Carregando materiais/);
  await h.click("all-days");
  assert.equal((h.root.innerHTML.match(/class="npc-day"/g)||[]).length,7);
});
test("LumiSpa + Boost connects the existing international gallery to the collection",async()=>{
  let config,active,opened;
  const sheet={classList:{contains:()=>false}};
  const document={
    body:{dataset:{}}, head:{append(){}}, createElement:()=>({}),
    getElementById:id=>id==="view-europa"?sheet:id==="openEuropeBtn"?{}:null,
    addEventListener(){}
  };
  const window={
    NuInternationalLibraryStatus:"ready",
    NuInternationalLibraryData:{"lumispa-boost/ar/1":[{type:"image",src:"/api/lumispa-boost-assets/1/1"}]},
    NuProductContent:{openCollection:c=>config=c},
    addEventListener(){},openMediaPreview:(...args)=>opened=args
  };
  const ctx={window,document,console,activateMainView:view=>{active=view;document.body.dataset.activeView=view},
    localStorage:{getItem:()=>null}};
  vm.runInNewContext(read("biblioteca-internacional-iris.js"),ctx);
  await window.openLumiBoostStrategy();
  assert.equal(active,"europa");assert.equal(config.totalDays,5);
  assert.equal(config.getItems(1)[0].mediaType,"image");
  config.openGallery(1,0);assert.equal(opened[2],1);
  config.onBack();assert.equal(active,"misrutinas");
});
test("European markets retain separate collections and localized media",async()=>{
  class Element {
    constructor(){this.isConnected=true;this.dataset={};this.style={};this.children=[];this.classList={contains:()=>false,add(){}}}
    append(...els){this.children.push(...els)}
    replaceChildren(...els){this.children=els}
    setAttribute(){}
    focus(){}
    querySelector(s){return this.nodes?.[s] || (s.startsWith(".europe-market") ? new Element() : null)}
  }
  const sheet=new Element(), list=new Element();
  sheet.nodes={"#europeList":list,"#europeBackBtn":new Element(),"#europeTitle":new Element(),"#europeSubtitle":new Element()};
  const document={
    body:{dataset:{}},documentElement:{},head:{append(){}},
    createElement:()=>new Element(),
    getElementById:id=>id==="view-europa"?sheet:id==="openEuropeBtn"?new Element():null,
    addEventListener(){}
  };
  let config;
  const window={
    NuEuropeComboReady:true,NuPortugalCollagenReady:true,scrollTo(){},addEventListener(){},
    NuProductContent:{openCollection:c=>config=c},
    NuInternationalLibraryStatus:"ready",
    NuInternationalLibraryData:{"collagen/it/1":[{type:"image",src:"/api/international-assets/collagen-it/1/1"}]}
  };
  const ctx={window,document,console,Event:class{},dispatchEvent(){},
    fetch:async()=>({ok:true,json:async()=>({ready:true})}),
    activateMainView:v=>document.body.dataset.activeView=v};
  vm.runInNewContext(read("biblioteca-internacional-iris.js"),ctx);
  await window.openEuropeStrategy();
  const markets=list.children[0];
  markets.children[2].onclick();
  const cards=list.children.slice(2);
  assert.equal(cards.length,2);
  cards[0].onclick();
  assert.equal(config.lang,"it");assert.equal(config.totalDays,10);
  assert.equal(config.getItems(1)[0].mediaType,"image");
});
