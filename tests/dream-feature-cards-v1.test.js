const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path'),test=require('node:test');
const root=path.resolve(__dirname,'..')+'/',source=fs.readFileSync(root+'nu-editorial-v15.js','utf8');
const board=require(root+'dream-board-v1.js'),el={innerHTML:'',querySelector(){return {scrollIntoView(){}}}},listeners={};
const document={getElementById:()=>el,addEventListener:(name,fn)=>listeners[name]=fn};
const ctx={document,window:{NuDreamBoard:{...board,saveBoardSettings:async()=>true},scrollTo(){},matchMedia:()=>({matches:true})},location:{hostname:'localhost'},console,URL,Blob,
 $:()=>el,checkOwner(){},renderSavedDreamWalls(){},dreamMessage(){},top:()=>'<header>Volver</header>',field:()=>'<textarea></textarea>',qualificationEntry:()=>'',go(){},
 data:{dreams:[],travel:{},fields:{}},
 dreamTemplate:'mosaic',dreamChoosing:false,dreamTemplateConfirmed:true,dreamReady:true,dreamCanSave:false,dreamStorage:'device',savedDreamWalls:[],dreamOwnerId:'one',
 dreamTemplateNames:{mosaic:'Mosaico',focus:'Editorial'},dreamTemplateDescriptions:{mosaic:'Dos fotos por fila',focus:'Una foto principal'},
 colors:['a','b','c'],esc:s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;')};
const cut=(a,b)=>{const x=source.indexOf(a),y=source.indexOf(b,x);assert(x>=0&&y>x,a);return source.slice(x,y)};
const code=cut('const dreamFeatureAssets=','const colors=')+cut('const paths=','const days=')+cut('function templatePosition(','const routePoint=')+cut('function travel(){','function profile(){')+cut('document.addEventListener("click",e=>{const b=e.target.closest("[data-v15]")','// Motion for drill-down');
vm.createContext(ctx);vm.runInContext(code,ctx);
const click=id=>listeners.click({target:{closest:()=>({dataset:{v15:id},closest:()=>null})}});
test('visual entries and the single Punta Cana video',()=>{
vm.runInContext('dreams()',ctx);
assert.match(el.innerHTML,/Punta Cana · referencia/);assert.match(el.innerHTML,/plane.webp/);assert.match(el.innerHTML,/car.webp/);assert.match(el.innerHTML,/family.webp/);
assert.equal((el.innerHTML.match(/class="nu-feature-hit"/g)||[]).length,2);
click('travel');assert.match(el.innerHTML,/Punta Cana · Primavera 2027/);assert.match(el.innerHTML,/travelplay:spring/);
assert.equal((el.innerHTML.match(/class="nu-trip-clip"/g)||[]).length,1);
assert(!el.innerHTML.includes("Madrid"));assert(!el.innerHTML.includes("travelplay:madrid"));
click('travelplay:spring');assert.match(el.innerHTML,/youtube-nocookie.com\/embed\/WXxDOVNx0qc/);
click('travelback');assert.match(el.innerHTML,/spring.webp/);assert.match(el.innerHTML,/nu-trip-clip/);
});
test('board and template selection preserve personal photos',()=>{
click('dreams');assert.match(el.innerHTML,/nu-feature-cards/);
click('dreamboard');assert.match(el.innerHTML,/nu-dream-template-board/);
click('dreamtemplates');assert.equal((el.innerHTML.match(/data-v15="dreamtemplate:/g)||[]).length,2);
click('dreamtemplate:focus');assert.match(el.innerHTML,/Editorial/);
ctx.data.dreams=[{photo:'data:image/jpeg;base64,AA',text:'Mi foto'}];
click('dreams');assert.match(el.innerHTML,/data:image\/jpeg;base64,AA/);assert(!el.innerHTML.includes('plane.webp'));
});
test('feature assets are local and included in the offline cache',()=>{
 const sw=fs.readFileSync(root+'service-worker.js','utf8');
 for(const name of ['plane','car','family','spring']){
  const file='assets/dream-features/'+name+'.webp';
  const bytes=fs.readFileSync(root+file);
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert(sw.includes('./'+file));
 }
 const cover=fs.readFileSync(root+'assets/dream-features/punta-cana.jpg');assert.equal(cover[0],255);assert.equal(cover[1],216);assert(sw.includes("./assets/dream-features/punta-cana.jpg"));
});
test("map actions are direct and the design chooser precedes the board",()=>{
 ctx.data.dreams=[];click('dreamboard');const html=el.innerHTML;
 assert.match(html,/data-v15="dreamphotos"/);assert.doesNotMatch(html,/data-v15="dreamaddquote"/);
 assert.equal((html.match(/data-v15="dreamslot:p/g)||[]).length,6);
 assert(!html.includes('data-v15="dreammenu"'));
 assert(html.indexOf('nu-dream-template-bar')<html.indexOf('nu-dream-template-board'));
});
test("a personal phrase appears in the overview without sample photos",()=>{
 ctx.data.dreams=[{text:"Más tiempo en familia",photo:""}];click('dreams');
 assert.match(el.innerHTML,/Más tiempo en familia/);assert(!el.innerHTML.includes('plane.webp'));
 ctx.data.dreams=[];
});
test("a new map offers two designs before editing",()=>{
 ctx.data.dreams=[];ctx.dreamTemplateConfirmed=false;ctx.dreamChoosing=false;click('dreamboard');
 assert.equal((el.innerHTML.match(/data-v15="dreamtemplate:/g)||[]).length,2);
 assert(!el.innerHTML.includes('nu-dream-template-board'));
 click('dreamtemplate:mosaic');assert.match(el.innerHTML,/nu-dream-template-board/);
 assert.equal(ctx.dreamTemplateConfirmed,true);
});
test("compact trip previews open the selected lesson and return to the list",()=>{
 const mounted=[];let destroyed=0;
 ctx.window.NuTripPlayer={mount:(_,video)=>mounted.push(video),destroy:()=>destroyed++};
 try{
  click("travel");assert.equal((el.innerHTML.match(/class="nu-trip-clip"/g)||[]).length,1);
  assert(!el.innerHTML.includes("data-trip-player"));
  click("travelplay:spring");assert.match(el.innerHTML,/nu-trip-lesson/);
  assert.equal(mounted[0].id,"WXxDOVNx0qc");
  click("travelback");assert.match(el.innerHTML,/nu-trip-clips/);assert(destroyed>=2);
 }finally{delete ctx.window.NuTripPlayer}
});


test("old phrases remain available outside the six photo grid",()=>{
 ctx.data.dreams=[{text:"Sueño anterior",photo:"",slot:"q0"},{photo:"data:image/jpeg;base64,AA",slot:"p4"}];
 click("dreamboard");
 assert.match(el.innerHTML,/Elementos anteriores/);
 assert.match(el.innerHTML,/Sueño anterior/);
 assert.equal((el.innerHTML.match(/data-v15="dreamslot:p/g)||[]).length,5);
 assert.doesNotMatch(el.innerHTML,/data-v15="dreamslot:q/);
 ctx.data.dreams=[];
});
test("a full board only offers the existing design for wallpaper download",()=>{
 ctx.data.dreams=Array.from({length:6},(_,i)=>({photo:"data:image/jpeg;base64,AA",slot:"p"+i}));
 click("dreamboard");assert.doesNotMatch(el.innerHTML,/data-v15="dreamphotos"/);
 assert.doesNotMatch(el.innerHTML,/data-v15="dreampexels"/);
 assert.match(el.innerHTML,/data-v15="dreamwall"/);
 const opened=[];ctx.dreamGeneration=1;ctx.wallCanSave=false;
 const saved=ctx.window.NuDreamBoard.open;
 ctx.window.NuDreamBoard.open=(items,options)=>opened.push({items,options});
 try { click("dreamtemplate:focus");click("dreamwall");assert.equal(opened[0].options.template,"focus");assert.equal(opened[0].items.length,6); }
 finally {ctx.window.NuDreamBoard.open=saved;ctx.data.dreams=[];}
});
