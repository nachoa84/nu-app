const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path'),test=require('node:test');
const root=path.resolve(__dirname,'..')+'/',source=fs.readFileSync(root+'nu-editorial-v15.js','utf8');
const board=require(root+'dream-board-v1.js'),el={innerHTML:'',querySelector(){return {scrollIntoView(){}}}},listeners={};
const document={getElementById:()=>el,addEventListener:(name,fn)=>listeners[name]=fn};
const ctx={document,window:{NuDreamBoard:{...board,saveBoardSettings:async()=>true},scrollTo(){},matchMedia:()=>({matches:true})},location:{hostname:'localhost'},console,URL,Blob,
 $:()=>el,checkOwner(){},renderSavedDreamWalls(){},dreamMessage(){},top:()=>'<header>Volver</header>',field:()=>'<textarea></textarea>',qualificationEntry:()=>'',go(){},
 data:{dreams:[],travel:{},fields:{}},travelPreviewUrl:'',travelVideoSource:'',
 dreamTemplate:'mosaic',dreamChoosing:false,dreamTemplateConfirmed:true,dreamReady:true,dreamCanSave:false,dreamStorage:'device',savedDreamWalls:[],dreamOwnerId:'one',
 dreamTemplateNames:{mosaic:'Distintos tamaños',focus:'Una foto grande',pairs:'Dos columnas'},dreamTemplateDescriptions:{mosaic:'Fotos y frases',focus:'Una foto arriba',pairs:'Dos columnas'},
 colors:['a','b','c'],esc:s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;')};
const cut=(a,b)=>{const x=source.indexOf(a),y=source.indexOf(b,x);assert(x>=0&&y>x,a);return source.slice(x,y)};
const code=cut('const dreamFeatureAssets=','const colors=')+cut('const paths=','const days=')+cut('function templatePosition(','const routePoint=')+cut('function travel(){','function profile(){')+cut('document.addEventListener("click",e=>{const b=e.target.closest("[data-v15]")','// Motion for drill-down');
vm.createContext(ctx);vm.runInContext(code,ctx);
const click=id=>listeners.click({target:{closest:()=>({dataset:{v15:id},closest:()=>null})}});
test('visual entries and both trip videos',()=>{
vm.runInContext('dreams()',ctx);
assert.match(el.innerHTML,/Madrid 2026/);assert.match(el.innerHTML,/plane.webp/);assert.match(el.innerHTML,/car.webp/);assert.match(el.innerHTML,/family.webp/);
assert.equal((el.innerHTML.match(/class="nu-feature-hit"/g)||[]).length,2);
assert(!el.innerHTML.includes('<button type="button" class="nu-feature-hit" data-v15="travel">Viaje'));
click('travel');assert.match(el.innerHTML,/Madrid 2026/);assert.match(el.innerHTML,/travelplay:madrid/);
click('travelplay:madrid');assert.match(el.innerHTML,/youtube-nocookie.com\/embed\/6W0__X2f3Uw/);
click('travelback');assert.match(el.innerHTML,/spring.webp/);assert.match(el.innerHTML,/nu-trip-clip/);
click('travelplay:spring');assert.match(el.innerHTML,/embed\/WXxDOVNx0qc/);
});
test('board and template selection preserve personal photos',()=>{
click('dreams');assert.match(el.innerHTML,/nu-feature-cards/);
click('dreamboard');assert.match(el.innerHTML,/nu-dream-template-board/);
click('dreamtemplates');assert.equal((el.innerHTML.match(/data-v15="dreamtemplate:/g)||[]).length,3);
click('dreamtemplate:focus');assert.match(el.innerHTML,/Una foto grande/);
ctx.data.dreams=[{photo:'data:image/jpeg;base64,AA',text:'Mi foto'}];
click('dreams');assert.match(el.innerHTML,/data:image\/jpeg;base64,AA/);assert(!el.innerHTML.includes('plane.webp'));
});
test('feature assets are local and included in the offline cache',()=>{
 const sw=fs.readFileSync(root+'service-worker.js','utf8');
 for(const name of ['madrid','plane','car','family','spring']){
  const file='assets/dream-features/'+name+'.webp';
  const bytes=fs.readFileSync(root+file);
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert(sw.includes('./'+file));
 }
});
test("map actions are direct and the design chooser precedes the board",()=>{
 ctx.data.dreams=[];click('dreamboard');const html=el.innerHTML;
 assert.match(html,/data-v15="dreamphotos"/);assert.match(html,/data-v15="dreamaddquote"/);
 assert(!html.includes('data-v15="dreammenu"'));
 assert(html.indexOf('nu-dream-template-bar')<html.indexOf('nu-dream-template-board'));
});
test("a personal phrase appears in the overview without sample photos",()=>{
 ctx.data.dreams=[{text:"Más tiempo en familia",photo:""}];click('dreams');
 assert.match(el.innerHTML,/Más tiempo en familia/);assert(!el.innerHTML.includes('plane.webp'));
 ctx.data.dreams=[];
});
test("a new map offers three designs before editing",()=>{
 ctx.data.dreams=[];ctx.dreamTemplateConfirmed=false;ctx.dreamChoosing=false;click('dreamboard');
 assert.equal((el.innerHTML.match(/data-v15="dreamtemplate:/g)||[]).length,3);
 assert(!el.innerHTML.includes('nu-dream-template-board'));
 click('dreamtemplate:pairs');assert.match(el.innerHTML,/nu-dream-template-board/);
 assert.equal(ctx.dreamTemplateConfirmed,true);
});
test("compact trip previews open the selected lesson and return to the list",()=>{
 const mounted=[];let destroyed=0;
 ctx.window.NuTripPlayer={mount:(_,video)=>mounted.push(video),destroy:()=>destroyed++};
 try{
  click("travel");assert.equal((el.innerHTML.match(/class="nu-trip-clip"/g)||[]).length,2);
  assert(!el.innerHTML.includes("data-trip-player"));
  click("travelplay:spring");assert.match(el.innerHTML,/nu-trip-lesson/);
  assert.equal(mounted[0].id,"WXxDOVNx0qc");
  click("travelback");assert.match(el.innerHTML,/nu-trip-clips/);assert(destroyed>=2);
 }finally{delete ctx.window.NuTripPlayer}
});
