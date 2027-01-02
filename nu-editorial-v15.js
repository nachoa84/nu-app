/* V15 integrated view. Personal notes and contacts are stored locally under the current user's ID. */
(()=>{
"use strict";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const skool="https://www.skool.com/nu-comunidad-5204";
const tiktokClassroom=skool; // Replace with the confirmed TikTok classroom link when supplied.
const dreamFeatureAssets="./assets/dream-features/";
const tripVideos={
 spring:{title:"Orlando · Viaje de Éxito 2027",channel:"Nu Skin Latinoamérica",url:"https://www.facebook.com/reel/2596169444204720/"},
 far:{id:"i7HTyT1rw2Q",title:"We Go Far · Shanghái 2026",channel:"Nu Skin Europe and Africa Opportunity"}
};
let dreamSection="overview",travelPlaying="";
const colors=["#f4d0c7","#dce9f4","#f7edbf","#dbe9df","#e6def5","#eedcc1"];
const paths={slideLock:"M7 10V8a5 5 0 0 1 10 0v2M6.5 10h11a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM12 14v3",slideUnlock:"M7 10V8a5 5 0 0 1 9.8-1.4M6.5 10h11a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM12 14v3",slideChevron:"m9 6 6 6-6 6",lock:"M6 10h12v11H6zM8 10V7a4 4 0 0 1 8 0v3",check:"m5 12 4 4L19 6",lockOpen:"M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Zm3 0V7a4 4 0 0 1 7.5-2M12 14v3",arrow:"M5 12h14m-6-6 6 6-6 6",back:"m14 5-7 7 7 7",plus:"M12 5v14M5 12h14",play:"m9 5 11 7-11 7z",target:"M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16m0-4a4 4 0 1 0 0-8 4 4 0 0 0 0 8",users:"M5 21v-2a7 7 0 0 1 14 0v2M15.5 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0",spark:"m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z",image:"M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5",trash:"M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13",layers:"m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"};
const journeyLockGlyph=()=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="v15-lock-shackle" d="M7 10V8a5 5 0 0 1 10 0v2"/><path d="M6.5 10h11a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM12 14v3"/></svg>';
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(paths[k]||paths.arrow)+'"/></svg>';
Object.assign(paths,{
 copy:"M8 8h12v13H8zM16 8V3H3v13h5",
 whatsapp:"M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.5-4.8a8.5 8.5 0 1 1 16-4.2ZM8.4 7.4c-.7.4-1.2 1.3-.9 2.4.6 2.6 3.5 5.6 6.2 6.2 1.1.3 2-.2 2.4-.9l.4-1.2-2.7-1.4-1 1a8 8 0 0 1-3.6-3.6l1-1-1.4-2.7z"
});
Object.assign(paths,{instagram:"M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z M17.5 6.5h.01"});
const round=(a,k,label,light=false)=>'<button type="button" class="v15-round'+(light?' light':'')+'" data-v15="'+a+'" aria-label="'+label+'" title="'+label+'">'+icon(k)+'</button>';
const arrow=()=>'<span class="v15-round light" aria-hidden="true">'+icon("arrow")+'</span>';
const button=(a,title,c=0,k="arrow")=>'<button type="button" class="v15-action" style="--card:'+colors[c%colors.length]+'" data-v15="'+a+'">'+icon(k)+'<strong>'+title+'</strong></button>';
const days=[
["Tu meta y tu lista",[["Definí tu meta","goal"],["Armá tu lista","contacts"]]],
["Tu historia y tus primeras invitaciones",[["Contá tu historia","story"],["Hacé tus invitaciones","invite"]]],
["Tu primera presentación",[["Coordiná tu primera presentación","presentation"]]],
["Seguimiento y contenido",[["Retomá conversaciones","follow"],["Compartí contenido","routines"]]],
["Tu primera venta",[["Asesorá a tus clientes","sales"]]],
["Construí tu equipo",[["Coordiná otra presentación","presentation"],["Acompañá a tu equipo","team"]]],
["Tu próximo nivel",[["Elegí tu estrategia","strategy"]]]
];
const names={goal:"Mi meta",contacts:"Mi lista",story:"Mi historia",invite:"Invitar",presentation:"Coordinar presentación",follow:"Seguimiento",routines:"Contenido",sales:"Asesorar",team:"Mi equipo",strategy:"Estrategias"};
const prompts=["¿Qué querés lograr?","¿Por qué es importante?","¿A qué te comprometés?"];
const fresh=()=>({fields:{},contacts:[],contactDraft:"",dreams:[],published:{},travel:{points:{initial:null,entries:[]}},avatar:""});
let data=fresh(),owner=null,day=0,step=0,returnTo="home",tip=0,completed=0,pendingContentDay=-1, guidedTask=null;
let dreamReady=false,dreamCanSave=false,dreamStorage="loading",dreamOwnerId=null,dreamGeneration=0,dreamTimer=null,dreamDirty=false,dreamRevision=0,dreamImporting=false;
let savedDreamWalls=[],wallReady=false,wallCanSave=false,wallBusy=false;
let dreamTemplate="vision",dreamChoosing=false,dreamTemplateConfirmed=true;
const dreamTemplateNames={vision:"Vision board",mosaic:"Mosaico",focus:"Editorial"};
const dreamTemplateDescriptions={
 vision:"Doce fotos superpuestas con una frase central.",
 mosaic:"Dos fotos por fila, de distintos tamaños.",
 focus:"Una foto principal y cinco complementarias."
};
function assignDreamSlots(){
 const slots=window.NuDreamBoard.assignSlots(data.dreams);
 data.dreams.forEach((item,i)=>{item.slot=slots[i]});
}
function freeDreamPhotoSlots(){
 return window.NuDreamBoard.templateLayout(dreamTemplate).cells.length-window.NuDreamBoard.assignSlots(data.dreams,dreamTemplate).filter(slot=>slot.startsWith("p")).length;
}
function renderSavedDreamWalls(){
 const container=$("nuSavedDreamWalls");if(!container)return;
 container.hidden=false;
 if(!wallReady){container.hidden=true;return}
 if(!wallCanSave){container.textContent="El guardado local de fondos no está disponible en este dispositivo.";return}
 if(!savedDreamWalls.length){container.hidden=true;return}
 window.NuDreamBoard.mountSaved(container,savedDreamWalls,deleteSavedDreamWall);
}
function loadSavedDreamWalls(generation){
 savedDreamWalls=[];wallReady=false;wallCanSave=false;wallBusy=false;
 if(!dreamOwnerId||!window.NuDreamBoard){wallReady=true;return}
 window.NuDreamBoard.loadWallpapers(dreamOwnerId).then(items=>{
  if(generation!==dreamGeneration)return;
  savedDreamWalls=items.filter(w=>w&&typeof w.id==="string"&&w.blob instanceof Blob&&w.blob.type.startsWith("image/"));
  wallReady=true;wallCanSave=true;renderSavedDreamWalls();
 }).catch(()=>{
  if(generation!==dreamGeneration)return;
  wallReady=true;wallCanSave=false;renderSavedDreamWalls();
 });
}
async function saveDreamWall(wall,generation){
 if(generation!==dreamGeneration||account()!==owner||!wallCanSave||wallBusy)throw Error("Guardado no disponible");
 const id=dreamOwnerId;
 const item={...wall,id:globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+"-"+Math.random().toString(36).slice(2),createdAt:new Date().toISOString()};
 const next=[item,...savedDreamWalls];wallBusy=true;
 try{
  await window.NuDreamBoard.saveWallpapers(id,next);
  if(generation!==dreamGeneration)return;
  savedDreamWalls=next;renderSavedDreamWalls();
 }finally{if(generation===dreamGeneration)wallBusy=false}
}
async function deleteSavedDreamWall(id){
 checkOwner();
 const startGeneration=dreamGeneration, startOwner=owner;
 if(!wallCanSave||wallBusy||!await window.NuDialogs.confirm("¿Eliminar este fondo guardado?"))return;
 if(startGeneration!==dreamGeneration||startOwner!==owner||!wallCanSave||wallBusy)return;
 const generation=dreamGeneration,ownerId=dreamOwnerId,next=savedDreamWalls.filter(w=>w.id!==id);
 wallBusy=true;
 try{
  await window.NuDreamBoard.saveWallpapers(ownerId,next);
  if(generation!==dreamGeneration)return;
  savedDreamWalls=next;renderSavedDreamWalls();
 }catch{
  if(generation===dreamGeneration)dreamMessage("No se pudo eliminar el fondo. Intentá de nuevo.");
 }finally{if(generation===dreamGeneration)wallBusy=false}
}
function refreshDreamMap(){
 if($("nuDreams")?.querySelector("[data-dream-board-map], [data-dream-overview]"))dreams();
}
function flushDreams(){
 if(dreamTimer){clearTimeout(dreamTimer);dreamTimer=null}
 if(!dreamDirty||!dreamOwnerId||!dreamReady||!dreamCanSave)return;
 dreamDirty=false;
 const generation=dreamGeneration,revision=dreamRevision;
 window.NuDreamBoard.save(dreamOwnerId,data.dreams).then(()=>{
  if(generation===dreamGeneration&&revision===dreamRevision){
   dreamStorage="device";updateDreamStorage();
  }
 }).catch(()=>{
  if(generation===dreamGeneration){dreamStorage="session";updateDreamStorage()}
 });
}
function queueDreamSave(immediate=false){
 if(!dreamReady||!dreamOwnerId||!dreamCanSave)return;
 dreamDirty=true;dreamRevision++;
 const status=$("nuDreamStorage");if(status)status.textContent="Guardando en este dispositivo…";
 if(dreamTimer)clearTimeout(dreamTimer);
 if(immediate)flushDreams();else dreamTimer=setTimeout(flushDreams,350);
}
function updateDreamStorage(){
 const el=$("nuDreamStorage");
 if(el)el.textContent=dreamStorage==="device"?"Guardado en este dispositivo.":"No se pudo guardar en este dispositivo. El mapa sigue disponible durante esta sesión.";
}
function loadDreams(){
 dreamReady=false;dreamCanSave=false;dreamStorage="loading";dreamDirty=false;dreamImporting=false;
 dreamTemplate="vision";dreamChoosing=false;dreamTemplateConfirmed=true;
 const generation=++dreamGeneration;
 try{dreamOwnerId=getRoutineProfile()?.userId?String(getRoutineProfile().userId):null}catch{dreamOwnerId=null}
 loadSavedDreamWalls(generation);
 if(!dreamOwnerId||!window.NuDreamBoard){
  dreamReady=true;dreamStorage="session";return;
 }
 Promise.all([window.NuDreamBoard.load(dreamOwnerId),window.NuDreamBoard.loadBoardSettings(dreamOwnerId)]).then(([items,settings])=>{
  if(generation!==dreamGeneration)return;
  data.dreams=items.filter(n=>n&&typeof n==="object").map(n=>({text:typeof n.text==="string"?n.text:"",photo:typeof n.photo==="string"&&n.photo.startsWith("data:image/")?n.photo:"",...(n.credit?.provider==="pexels"?{credit:n.credit}:{}),slot:n.slot}));
  assignDreamSlots();
  if(typeof settings[0]?.template==="string"){
   dreamTemplate=window.NuDreamBoard.normalizeTemplate(settings[0].template);dreamChoosing=false;dreamTemplateConfirmed=true;
  }
  dreamReady=true;dreamCanSave=true;dreamStorage="device";refreshDreamMap();
 }).catch(()=>{
  if(generation!==dreamGeneration)return;
  dreamReady=true;dreamStorage="session";refreshDreamMap();
 });
}
function dreamMessage(message){
 const el=$("nuDreamMessage");if(el)el.textContent=message;
}
function chooseDreamPhotos(index=null,slot=null){
 if(!dreamReady||dreamImporting||!window.NuDreamBoard)return;
 if(index===null&&freeDreamPhotoSlots()<=0){dreamMessage("Ya agregaste todas las fotos. Tocá una para cambiarla.");return}
 const input=document.createElement("input");input.type="file";input.accept="image/*";input.multiple=index===null&&!slot;
 const current=data,generation=dreamGeneration,target=index===null?null:data.dreams[index];
 input.hidden=true;document.body.append(input);input.addEventListener("cancel",()=>input.remove(),{once:true});
 input.onchange=async()=>{
  input.remove();const files=Array.from(input.files||[]);if(!files.length)return;
  if(current!==data||generation!==dreamGeneration)return;
  dreamImporting=true;let added=0,failed=0,skipped=0;
  dreamMessage("Preparando imágenes…");
  for(const file of files){
   if(!target&&freeDreamPhotoSlots()<=0){skipped=files.length-added-failed;break}
   try{
    const photo=await window.NuDreamBoard.readImage(file);
    if(current!==data||generation!==dreamGeneration)return;
    if(target){if(!data.dreams.includes(target))break;target.photo=photo;delete target.credit}
    else {
     if(freeDreamPhotoSlots()<=0){skipped=files.length-added-failed;break}
     const available=slot&&!data.dreams.some(n=>n.slot===slot)?slot:null;
     data.dreams.push({text:"",photo,...(available?{slot:available}:{})});
     assignDreamSlots();
    }
    added++;queueDreamSave();
   }catch{failed++}
  }
  if(current!==data||generation!==dreamGeneration)return;
  dreamImporting=false;flushDreams();refreshDreamMap();
  dreamMessage(failed?("Imágenes agregadas: "+added+". No se pudieron abrir: "+failed+". Probá con JPG o PNG."):(added===1?"Imagen agregada.":"Imágenes agregadas."));
  if(skipped)dreamMessage("Alcanzaste el máximo de fotos. Tocá una para cambiarla.");
 };
 input.click();
}
window.addEventListener("pagehide",flushDreams);
window.addEventListener("resize",fitDreamPreview);
window.visualViewport?.addEventListener("resize",fitDreamPreview);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")flushDreams()});
const total=days.reduce((n,d)=>n+d[1].length,0);
const offset=d=>days.slice(0,d).reduce((n,x)=>n+x[1].length,0);
const dayOpen=d=>Number.isInteger(d)&&d>=0&&d<days.length&&completed>=offset(d);
const actionOpen=(d,i)=>dayOpen(d)&&Number.isInteger(i)&&i>=0&&i<days[d][1].length&&completed>=offset(d)+i;
const dayDone=d=>completed>=offset(d+1);
const progressKey=()=>{try{const id=getRoutineProfile()?.userId;return id?"nu-editorial-progress-v1:"+encodeURIComponent(String(id)):null}catch{return null}};
// Demostración temporal solo disponible en la vista previa de desarrollo.
const isJourneyDemoHost=()=>location.hostname==="localhost"||location.hostname==="127.0.0.1"||location.hostname==="4d2c3a61-843a-4bcb-a128-6f861a2ddc66-00-3632tr0s8henp.worf.replit.dev";
const journeyDemoKey=()=>{const k=progressKey();return k?k+":demo-v1":null};
function isJourneyDemo(){try{const k=journeyDemoKey();return isJourneyDemoHost()&&!!k&&localStorage.getItem(k)!==null}catch{return false}}
function loadProgress(){try{const key=isJourneyDemo()?journeyDemoKey():progressKey();const n=key?Number(localStorage.getItem(key)):0;return Number.isInteger(n)?Math.min(total,Math.max(0,n)):0}catch{return 0}}
function saveProgress(){try{const key=isJourneyDemo()?journeyDemoKey():progressKey();if(key)localStorage.setItem(key,String(completed));}catch{}syncJourneyProgress(true);}
// Sincroniza únicamente el contador. Los textos personales quedan guardados en el dispositivo.
let journeySyncRunning=false,journeySyncPending=false;
function syncJourneyProgress(started=false){
 if(isJourneyDemo())return;
 const key=progressKey();if(!key)return;
 try{if(started)localStorage.setItem(key+":started","1")}catch{}
 journeySyncPending=true;
 if(journeySyncRunning)return;
 journeySyncRunning=true;
 (async()=>{
  while(journeySyncPending){
   journeySyncPending=false;
   const currentKey=progressKey();if(!currentKey)continue;
   let userId,local,wasStarted;
   try{
    userId=getRoutineProfile()?.userId;local=loadProgress();
    wasStarted=local>0||localStorage.getItem(currentKey+":started")==="1";
   }catch{continue}
   if(!userId)continue;
   try{
    const response=await fetch("/api/journey/progress",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({userId,completed:local,started:wasStarted})});
    if(!response.ok)continue;
    const result=await response.json();
    if(progressKey()!==currentKey||isJourneyDemo())continue;
    const remote=result.completed;
    if(Number.isInteger(remote)&&remote>loadProgress()&&remote<=total){
     localStorage.setItem(currentKey,String(remote));checkOwner();completed=remote;
     if(guidedTask&&completed>offset(guidedTask.day)+guidedTask.index){
      guidedTask=null;if($("view-recorrido")?.classList.contains("active"))journey();
     }
     home();
     if($("nuJourney")?.querySelector(".v15-stack-relief"))journey();
    }
    if(result.remindNow&&typeof toast==="function"){
     toast("Tenés etapas pendientes en Tu inicio.",{type:"info",duration:10000,actionLabel:"Continuar",onAction:()=>{returnTo="journey";go("recorrido")}});
    }
   }catch{} // El progreso local se reintenta al volver a conectarse.
  }
 })().finally(()=>{journeySyncRunning=false});
}
// Keep the original goal key so existing goals (including empty edits) survive upgrades.
const goalKeys=["goal0","goal1","goal2"];
const noteKeys=new Set([...goalKeys,"story","invite","inviteSecond","presentationSecond","follow","followSecond","sales","team","strategy","sponsorMessage","travelGoal","travelAction",...Array.from({length:7},(_,i)=>"sale"+i)]);
const goalsKey=()=>{const key=progressKey();return key?key+":goals-v1":null};
const notesKey=()=>{const key=progressKey();return key?key+":notes-v1":null};
function readNoteMap(key,allowed){
 if(!key)return {};
 try{
  const raw=JSON.parse(localStorage.getItem(key)||"{}");
  return Object.fromEntries(allowed.filter(id=>typeof raw?.[id]==="string").map(id=>[id,raw[id]]));
 }catch{return {}}
}
function loadNotes(){
 return {...readNoteMap(notesKey(),[...noteKeys].filter(id=>!goalKeys.includes(id))),...readNoteMap(goalsKey(),goalKeys)};
}
function saveNote(id,value){
 if(!noteKeys.has(id)||typeof value!=="string")return false;
 const isGoal=goalKeys.includes(id),key=isGoal?goalsKey():notesKey();
 if(!key)return false;
 try{
  // Update only the edited field; don't overwrite other notes from a stale tab.
  const current=readNoteMap(key,isGoal?goalKeys:[...noteKeys].filter(k=>!goalKeys.includes(k)));
  current[id]=value;
  localStorage.setItem(key,JSON.stringify(current));
  return true;
 }catch{return false}
}
let noteSaveWarned=false;
// Store the complete list and the pending name together; an add or removal
// is persisted immediately without sharing any contact data with the server.
const contactsKey=()=>{const key=progressKey();return key?key+":contacts-v1":null};
function loadContactState(){
 const key=contactsKey();
 try{
  const raw=key?JSON.parse(localStorage.getItem(key)||"null"):null;
  return {
   contacts:Array.isArray(raw?.contacts)?raw.contacts.filter(n=>typeof n==="string"&&n.trim().length>0&&n.length<=100):[],
   contactDraft:typeof raw?.contactDraft==="string"?raw.contactDraft.slice(0,100):""
  };
 }catch{return {contacts:[],contactDraft:""}}
}
function saveContactState(){
 const key=contactsKey();let saved=false;
 if(key){
  try{localStorage.setItem(key,JSON.stringify({contacts:data.contacts,contactDraft:data.contactDraft}));saved=true}catch{}
 }
 if(saved)noteSaveWarned=false;
 else if(!noteSaveWarned&&typeof toast==="function"){
  noteSaveWarned=true;toast("No se pudo guardar tu lista en este dispositivo. Los cambios siguen en esta sesión.");
 }
 return saved;
}
function setContactDraft(value){
 data.contactDraft=String(value).slice(0,100);saveContactState();
}
function addContact(){
 const name=$("v15Name")?.value.trim().slice(0,100);
 if(!name)return;
 data.contacts.push(name);data.contactDraft="";saveContactState();tool("contacts");
}
function removeContact(index){
 if(!Number.isInteger(index)||index<0||index>=data.contacts.length)return;
 data.contacts.splice(index,1);saveContactState();tool("contacts");
}
function fitGoalNote(t){
 if(!t||!t.style||!Number.isFinite(t.scrollHeight))return;
 // scrollHeight handles wrapping, pasted text and line breaks even without field-sizing support.
 t.style.height="auto";
 t.style.height=Math.max(t.scrollHeight, t.id==="v15GoalNote0"?90:66)+"px";
}
function fitGoalNotes(){
 const root=$("nuJourney");root?.querySelectorAll?.(".v15-goal-note textarea").forEach(fitGoalNote);
}
function updateGoalStatus(saved){
 const el=$("v15GoalSaveStatus");if(!el)return;
 const msg=saved?"Guardado en este dispositivo.":"No se pudo guardar en este dispositivo. Tu texto sigue en esta sesión.";
 if(el.textContent!==msg)el.textContent=msg;
}
const finishedDays=()=>days.filter((_,i)=>dayDone(i)).length;
const statusIcon=k=>'<span class="v15-round light" aria-hidden="true">'+icon(k)+'</span>';
function account(){try{const p=getRoutineProfile()||{};return String(p.userId||p.id||p.email||p.name||p.firstName||"")}catch{return ""}}
const travelPointsKey=()=>{try{const id=getRoutineProfile()?.userId;return id?"nu-travel-points-punta-cana-2027-v1:"+encodeURIComponent(String(id)):null}catch{return null}};
// Store integer hundredths to avoid rounding errors in fractional PE.
function pointCents(v){if(v===""||v==null)return null;const n=Number(v);return Number.isFinite(n)&&n>=0&&n<=1000000&&Math.abs(n*100-Math.round(n*100))<0.00001?Math.round(n*100):null}
const validCents=n=>Number.isSafeInteger(n)&&n>=0&&n<=100000000;
function loadTravelPoints(){
 try{
  const key=travelPointsKey(),p=key?JSON.parse(localStorage.getItem(key)||"{}"):{};
  if(p&&Object.hasOwn(p,"initial")){
   return {initial:validCents(p.initial)?p.initial:null,entries:Array.isArray(p.entries)?p.entries.filter(e=>e&&validCents(e.amount)&&e.amount>0).slice(-1000).map(e=>({amount:e.amount,date:typeof e.date==="string"?e.date:""})):[]};
  }
  const target=pointCents(p?.target),earned=pointCents(p?.earned);
  return {initial:target!==null&&target>0&&earned!==null?Math.max(0,target-earned):null,entries:[]};
 }catch{return {initial:null,entries:[]}}
}
function saveTravelPoints(){try{const key=travelPointsKey();if(!key)return false;localStorage.setItem(key,JSON.stringify(data.travel.points));return true}catch{return false}}
const pointsFormat=n=>Number(n).toLocaleString("es-AR",{maximumFractionDigits:2});
function pointStats(){
 const p=data.travel.points,ready=p.initial!==null;
 const deducted=p.entries.reduce((sum,e)=>sum+e.amount,0);
 return {ready,missing:ready?Math.max(0,p.initial-deducted)/100:null,initial:ready?p.initial/100:null,deducted:deducted/100,pct:ready?(p.initial===0?100:Math.min(100,deducted/p.initial*100)):0};
}

function loadPublished(){try{const k=isJourneyDemo()?journeyDemoKey():progressKey();const p=k?JSON.parse(localStorage.getItem(k+":states")||"{}"):{};return Object.fromEntries(days.map((_,i)=>[i,p?.[i]===true]))}catch{return {}}}
function savePublished(){try{const k=isJourneyDemo()?journeyDemoKey():progressKey();if(k)localStorage.setItem(k+":states",JSON.stringify(data.published))}catch{}}
const assistResources=[
 ["Cómo contestar tus primeras consultas","https://www.skool.com/teamelites/classroom/92e166e7?md=517402404ced4c2b89c7d4bd342fecbf"],
 ["Asesoramiento, ventas y objeciones","https://www.skool.com/teamelites/classroom/92e166e7?md=db3217c06d6f4cb892ea33c73e7abfa6"],
 ["Mi primera venta","https://www.youtube.com/watch?v=-9zpcx1_Mt8"]
];
const saleTexts=[
 ["Primera consulta","¡Hola! Qué bueno que me escribiste 😊 ¿Qué te llamó la atención del producto? Contame un poquito qué estás buscando y te paso la información que mejor se adapte a vos."],
 ["Me pregunta el precio","¡Claro! Te paso el precio actualizado y las opciones disponibles. ¿Me contás qué producto te interesó y en qué país estás? Así te comparto la información correcta."],
 ["Quiero conocer su necesidad","Para poder asesorarte mejor, ¿qué te gustaría incorporar o mejorar en tu rutina? ¿Estás usando algún producto actualmente?"],
 ["Cómo se usa","Te comparto las indicaciones oficiales del producto y cómo incorporarlo a tu rutina. También te puedo acompañar con las dudas que tengas al empezar."],
 ["Me parece caro","Te entiendo. Si querés, revisamos las opciones y vemos cuál se adapta a tu presupuesto y a lo que estás buscando, sin compromiso."],
 ["Seguimiento de consulta","¡Hola! ¿Cómo estás? Quería saber si pudiste mirar la información que te pasé. ¿Te quedó alguna duda o querés que revisemos alguna opción?"],
 ["Acompañar la compra","¡Genial! Te puedo guiar con el pedido, confirmar el precio y las opciones de entrega antes de que decidas. Cuando lo recibas, te ayudo con las indicaciones de uso."]
];
function assistEntry(back){return '<button type="button" class="v15-quick-entry v15-assist-entry" data-v15="assist:'+back+'"><span>'+icon("users")+'</span><div><strong>Asesoramiento y ventas.</strong><small>Respuestas listas para copiar</small></div>'+arrow()+'</button>'}

function shareControls(id){
 return '<div class="v15-share-controls"><button type="button" data-v15="copytext:'+id+'">Copiar texto '+icon("check")+'</button><button type="button" data-v15="sharetext:'+id+'">WhatsApp '+icon("arrow")+'</button><span class="v15-copy-status" role="status"></span></div>';
}
function assistance(back="journey"){
 $("nuJourney").innerHTML=top("Consultas",back)+'<h1>Asesoramiento y ventas.</h1><p class="v15-assist-intro">Elegí una situación, adaptá el mensaje a la persona y compartilo. Usá información y precios vigentes del producto.</p>'+saleTexts.map(([title,msg],i)=>{const id="v15Sale"+i;return '<details class="v15-message-card" style="--msg-color:'+colors[i%6]+'"><summary>'+esc(title)+'<span>'+icon("arrow")+'</span></summary><textarea id="'+id+'" aria-label="'+esc(title)+'" rows="5" data-v15-field="sale'+i+'">'+esc(data.fields["sale"+i]??msg)+'</textarea>'+shareControls(id)+'</details>'}).join("")+'<h2 class="v15-heading">Profundizá.</h2>'+assistResources.map(([t,url])=>'<a class="v15-resource-link" href="'+url+'" target="_blank" rel="noopener noreferrer">'+esc(t)+arrow()+'</a>').join("");window.scrollTo?.({top:0,behavior:"auto"});
}
const sponsorMessage="¡Hola! Ya tengo lista mi historia. ¿Me ayudás a preparar mis primeras invitaciones? Me gustaría coordinar con vos cuándo invitar y cuándo podríamos hacer las presentaciones. ¿Cuándo tenés un ratito para hablar?";
function sponsorReady(message){return Boolean(message?.trim())}
function sponsorEntry(){
 return '<article class="v15-sponsor-entry"><div><strong>Coordiná con tu patrocinadora</strong><small>Prepará tus invitaciones y presentaciones</small></div>'+round("sponsor","arrow","Abrir coordinación con tu patrocinadora",true)+'</article>';
}
function sponsor(){
 if(day!==1||!dayOpen(day)){detail();return}
 const id="v15SponsorMessage",message=data.fields.sponsorMessage??sponsorMessage;
 const share=round("sharetext:"+id,"whatsapp","Compartir por WhatsApp",true);
 $("nuJourney").innerHTML=top("Coordinación","detail")+'<div class="v15-sponsor-intro"><h1>Coordiná con tu patrocinadora.</h1><p>Con tu historia lista, tu patrocinadora puede ayudarte a preparar las primeras invitaciones y presentar la oportunidad a tus contactos.</p><p>Escribile para coordinar cuándo invitar y cuándo podrían hacer una presentación.</p></div><article class="v15-write v15-report-write v15-invite-sponsor"><h2>Mensaje a mi patrocinadora</h2><textarea id="'+id+'" data-v15-field="sponsorMessage" aria-label="Mensaje a mi patrocinadora" rows="5">'+esc(message)+'</textarea><div class="v15-share-controls v15-sponsor-controls"><div class="v15-sponsor-control">'+(sponsorReady(message)?share:share.replace("<button ","<button disabled "))+'<span>WhatsApp</span></div><div class="v15-sponsor-control">'+round("copytext:"+id,"copy","Copiar mensaje",true)+'<span>Copiar</span></div><span class="v15-copy-status" role="status"></span></div></article>';
 window.scrollTo?.({top:0,behavior:"auto"});
}
function updateSponsorMessage(){
 const message=$("v15SponsorMessage"),share=document.querySelector('[data-v15="sharetext:v15SponsorMessage"]');
 if(message&&share)share.disabled=!sponsorReady(message.value);
}
async function copyMessage(id,b){
 const t=$(id),status=b.closest?.(".v15-share-controls")?.querySelector(".v15-copy-status");if(!t)return;try{if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(t.value);if(status)status.textContent="Texto copiado."}catch{t.focus();t.select();if(status)status.textContent="Texto seleccionado. Usá Copiar en tu dispositivo."}
}
function checkOwner(){const k=account();if(owner!==k){const previousOwner=owner;noteSaveWarned=false;window.NuTripPlayer?.destroy();flushDreams();const wall=$("nuDreamWallpaper");if(wall?.open)wall.close();const editor=$("nuDreamEditor");if(editor?.open)editor.close();const savedWall=$("nuDreamSavedPreview");if(savedWall?.open)savedWall.close();window.NuDreamBoard?.clearGallery();const dlg=$("v15PointsDialog");if(dlg?.open)dlg.close();data=fresh();dreamSection="overview";travelPlaying="";owner=k;step=0;day=0;pendingContentDay=-1;guidedTask=null;completed=loadProgress();data.travel.points=loadTravelPoints();data.published=loadPublished();Object.assign(data.fields,loadNotes());Object.assign(data,loadContactState());loadDreams();refreshDreamMap();if(previousOwner!==null){if($("nuJourney")?.querySelector("[data-v15-field], #v15Name"))journey();if($("nuDreams")?.querySelector("[data-v15-field]"))dreams();}}}
const field=(key,placeholder)=>'<textarea data-v15-field="'+key+'" aria-label="'+esc(placeholder)+'" placeholder="'+esc(placeholder)+'">'+esc(data.fields[key])+'</textarea>';
const go=v=>activateMainView(v);
const tileArt={
goal:'<circle cx="60" cy="62" r="39"/><circle cx="60" cy="62" r="26"/><circle cx="60" cy="62" r="12"/><path d="M60 62 108 14M86 17v21h21M95 9v20h20"/>',
contacts:'<circle cx="44" cy="38" r="18"/><circle cx="88" cy="49" r="14"/><path d="M13 106v-10a31 31 0 0 1 62 0v10M79 76a25 25 0 0 1 29 25v5M26 108h37"/>',
invite:'<path d="M13 46 109 12 83 109 59 77 38 94 41 62Z M41 62 109 12 59 77"/><path d="M15 88l-6 7M25 103l-8 8" opacity=".65"/>',
presentation:'<rect x="15" y="21" width="98" height="67" rx="12"/><path d="m56 40 24 15-24 15zM64 88v22M44 110h40"/>',
follow:'<path d="M104 57a44 44 0 0 0-77-29l-10 12M17 18v22h23M24 68a44 44 0 0 0 77 29l10-12M111 107V85H89"/><path d="m51 62 9 9 19-22"/>',
story:'<path d="M19 17h61a16 16 0 0 1 16 16v71H35a16 16 0 0 1-16-16zM35 17v87M48 42h34M48 56h25M48 70h29"/><path d="m85 64 22-22 8 8-22 22-10 2z"/>',
sales:'<path d="M27 40h74l8 72H19zM46 42V30a18 18 0 0 1 36 0v12"/><path d="m50 77 10 10 20-23"/>',
team:'<circle cx="64" cy="26" r="13"/><circle cx="23" cy="65" r="12"/><circle cx="105" cy="65" r="12"/><path d="M48 54a18 18 0 0 1 32 0M5 108a18 18 0 0 1 36 0M87 108a18 18 0 0 1 36 0M47 78l17-12 17 12M64 66v39M56 105h16"/>'
};
const tileVisual=k=>'<svg class="v15-tile-art" viewBox="0 0 128 128" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(tileArt[k]||tileArt.goal)+'</svg>';
const skoolWordmark=()=>'<span class="v15-skool-wordmark" aria-label="Skool"><span>s</span><span>k</span><span>o</span><span>o</span><span>l</span></span>';
const sk=(entry=false)=>'<a class="v15-skool'+(entry?' v15-skool-entry':'')+'" href="'+skool+'" target="_blank" rel="noopener noreferrer">'+skoolWordmark()+'<h2>Unite a nuestra comunidad.</h2><p>Formación y acompañamiento.</p><span class="v15-round light">'+icon("arrow")+'</span></a>';
const top=(title,back="journey")=>'<header class="v15-top">'+round(back,"back","Volver",true)+'<span>'+title+'</span><span class="v15-spacer"></span></header>';
const initials=()=>{try{const p=getRoutineProfile()||{};return (p.lastName?[p.name||p.firstName||"",p.lastName]:String(p.name||p.firstName||"Nu").trim().split(/\s+/).slice(0,2)).map(n=>n.trim()[0]||"").join("").toUpperCase()||"NU"}catch{return "NU"}};
const profileName=()=>{try{const p=getRoutineProfile()||{};return [p.name||p.firstName||"",p.lastName||""].filter(Boolean).join(" ").trim()}catch{return ""}};
const demoPhoto="data:image/webp;base64,UklGRs4DAABXRUJQVlA4IMIDAACQGwCdASpgAGAAPrFInEonJCKhsPrtKOAWCWNkeVdgp4Sl7wrYaZhyFh8ff19ZMl9UIoccUa99WDNle9HI2LTDECr3LreyhW2aDdJ6w71SlenCJvD/d/ujfGI5rLe7mSn3jMuatp9nL7laABvGI8R57wZdAlhbGN//bsn/9yKXpBzNsfQK+omOLCrJhSDoRHiZu9wPSWLR9zObjejRMLXtqZ7Yr9HBBXWNEg2un5YEn/57akdHm+ezmAsW2yPrtskKKfuMd/0xPv8ER3Jrc4Sq/9v1FGsvCeyWfI2HZfGgbnmPRFMAAP7wdFobfrqMGicnlS9VOqmwPSf7tKONiDTW6LmhUDsjc1V4w5eMTm4HUbmNZfChMGXSnZOUBdwdlZDlKSiA4y93Ixo7D4B0ubtVQ+z/e89ek+oBx3NkcOkmPXJ9mQCYz2rZ5fZquqJJPlG6cjqAYEzWSvJO9LpFrV1cLpxwN2PsBqxqcI1s/qbeUjtBFjIHCCITIQ43aBix9QQMk1iOa4fKAWkm502XW+3pvUtCb3MVF7XP3hFkFo2wbBvX176s97KWVxMtRMKj5Ruy0QwKvgAqg2Hi5ETk1nDdD7tfer5k7PwPjqfWuc4/SJuC9Z/xp619rrKjmOR7QJ0SrD9kHM3MKyZVKFCsEh+qbqRBeSP80k5U1Ywu4Q0EVPVVC9FE3/oSMeWolOUqqzGEE9odWTSIggrAZHPnXGYY0A/IsbmbMclIOszJLAL1+xGZ247LSNbXwE4CtcujEhvgM42LyHdIRCdBiqmhwC2ND1qYbhigd46YkHvaBPqbFlXk6A1fZOLJzzwoSIfOgr5RwtwfgR1i7UFKbOP9wp81a9Txznr5/hdkkgkLggjmBQ6kPDZ8bd3fF6PDPkJRusH7p63bKNqu58/YoKNJldFZxLavM166Yufv8PKdHVDApa4IfmA8lWliQKzjSoshPKhGbqZg//tVUd8IZvlAK5ukABb5hi3ubSmJBgngKQydw/r5aXCDyZH/8qQl/4TkDQmi3zbthJ4OGLnwy7kWJyM8/GqRsu9n3DQ+ZTuWpkk7yx27C6RpHyap6rwyCOjJk/Zgwwam6gRjXnuhzZTJtMe3/TbPscpUNHC6+PIn758+7aTGKd7drGKZlViC2JUEj0pzu/mi26vpTPzN7UIpHv67giKVjYvPs0FElfeuERIjRVwkXtmUZSnbFwQ1fvj5Qg5sYCFGkMswW6RRr13+T2kJzwEv7ifPw2fssABiDFUWyqrm3ogIavMes+A8IxBJWeAAAA==";
const avatar=()=>{let p={};try{p=getRoutineProfile()||{}}catch{}const photo=p.profilePhoto;if(typeof photo==="string"&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo)&&photo.length<250000)return '<img src="'+esc(photo)+'" alt="Foto de perfil">';return esc(initials())};
function home(){checkOwner();const root=$("nuEditorialHome");if(!root)return;root.innerHTML='<button class="v15-hero" data-v15="journey" type="button"><h2>Tu inicio.</h2><div class="v15-hero-body"><div class="v15-hero-copy"><span class="v15-progress-label"><strong>'+finishedDays()+'</strong><span> de 7 etapas</span></span><span class="v15-progress-track"><i style="width:'+(finishedDays()/7*100)+'%"></i></span></div>'+arrow()+'</div></button>'+sk(true)+'<button class="nmd-entry" type="button" data-nmd-open><span class="nmd-entry-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14v-3a9 9 0 0 1 18 0v3M3 14h4v7H5a2 2 0 0 1-2-2zM21 14h-4v7h2a2 2 0 0 0 2-2z"/></svg></span><strong>Mindset del día</strong><svg class="nmd-entry-wave" viewBox="0 0 44 22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 13v4M6 10v10M10 6v14M14 9v11M18 12v8M22 8v12M26 4v16M30 8v12M34 12v8M38 10v10M42 14v4"/></svg>'+arrow()+'</button>'+'<h2 class="v15-heading">Explorá</h2><div class="v15-carousel">'+[["Metas","goal","target"],["Contactos","contacts","users"],["Invitación","invite","arrow"],["Presentación","presentation","play"],["Seguimiento","follow","arrow"],["Asesoramiento","sales","users"],["Mi historia","story","spark"],["Trabajo en equipo","team","users"]].map((x,i)=>'<button class="v15-tile" style="--card:'+colors[i%6]+'" data-v15="'+x[1]+'">'+tileVisual(x[1])+'<strong>'+x[0]+'.</strong>'+arrow()+'</button>').join("")+'</div>';let h=document.querySelector(".home-page-header");if(h){let a=h.querySelector(".v15-avatar");if(!a){a=document.createElement("button");a.type="button";a.className="v15-avatar";a.dataset.v15="profile";a.setAttribute("aria-label","Mi perfil");h.prepend(a)}a.innerHTML=avatar()}}
function journey(justCompleted=-1){
 checkOwner();
 const active=days.findIndex((_,i)=>dayOpen(i)&&!dayDone(i));
 const stack=days.map((d,i)=>{
   const locked=!dayOpen(i),done=dayDone(i);
   const state=locked?" v15-locked":done?" v15-day-done":" v15-day-current";
   const motion=i===justCompleted?" v15-day-settle":justCompleted>=0&&i===active?" v15-day-rise":"";
   return '<button type="button" class="v15-day'+state+motion+'" style="--card:'+colors[i%6]+';--layer:'+(i+1)+'" data-v15="day:'+i+'" '+(locked?'disabled aria-label="'+esc(d[0])+', bloqueado"':done?'aria-label="'+esc(d[0])+', completado"':'aria-current="step" aria-label="'+esc(d[0])+', etapa activa"')+'><small>'+String(i+1).padStart(2,"0")+'</small><strong>'+d[0]+'.</strong>'+statusIcon(locked?"lock":done?"check":"arrow")+'</button>';
 }).join("");
 $("nuJourney").innerHTML='<h1>Tu inicio.</h1>'+'<div class="v15-stack v15-stack-relief" aria-label="Recorrido de siete etapas">'+stack+'</div>'+assistEntry("journey")+'<a class="v15-tiktok-entry" href="'+tiktokClassroom+'" target="_blank" rel="noopener noreferrer"><span class="v15-tiktok-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4v12a4.5 4.5 0 1 1-4.5-4.5M14 4c0 3.3 2.7 5.8 6 6"/></svg></span><span class="v15-tiktok-copy"><strong>Estrategia TikTok.</strong><small>En Skool</small></span>'+arrow()+'</a>'+(justCompleted>=0?'<span class="v15-sr" role="status">Etapa '+(justCompleted+1)+' completada. '+(active>=0?'Etapa '+(active+1)+' desbloqueada.':'Recorrido completo.')+'</span>':"");
 if(justCompleted>=0){window.scrollTo?.({top:0,behavior:"auto"});const next=$("nuJourney").querySelector?.('[data-v15="day:'+active+'"]');next?.focus({preventScroll:true});}
}
function detail(){
 if(!dayOpen(day)){journey();return}
 const d=days[day];$("nuJourney").innerHTML=top("Etapa "+(day+1))+'<h1>'+esc(d[0])+'.</h1><div class="v15-step-list">'+d[1].map((x,i)=>{
  const open=actionOpen(day,i),done=completed>offset(day)+i;
  const state=done?"done":open?"current":"locked";
  const label=x[0]+(done?", tarea completada. Revisar":open?", tarea actual":", tarea bloqueada");
  return (day===1&&i===1?sponsorEntry():"")+'<article class="v15-step v15-step-'+state+(!open?' v15-locked':'')+'" style="--card:'+colors[i%6]+'"><button type="button" class="v15-action" data-v15="step:'+i+'" aria-label="'+esc(label)+'" '+(!open?'disabled':!done?'aria-current="step"':'')+'>'+icon("play")+'<strong>'+esc(x[0])+'</strong>'+statusIcon(done?"check":open?"arrow":"lock")+'</button></article>';
 }).join("")+'</div>';
}
// Practical learning cards: existing milestone order and completion offsets remain intact.
const practice={
 goal:{title:"Definí tu meta.",task:"Definí tu objetivo para los próximos 90 días.",lesson:"Establecer metas",link:"https://www.skool.com/teamelites/classroom/9130e9a2?md=b4af0250aa614e5cafa6c9d476c21750"},
 contacts:{title:"Armá tu lista.",task:"Anotá tus primeros 30 contactos.",lesson:"Lista de contactos",link:"https://www.skool.com/teamelites/classroom/eb548f79?md=4621b63c3c70406bbb1ff71b2f4951d6"},
 story:{title:"Contá tu historia.",task:"Prepará tu historia en menos de dos minutos.",lesson:"Mi historia",example:"Empecé porque buscaba algo que pudiera combinar con mi trabajo. Me gustó la posibilidad de aprender con un equipo y quiero construir algo propio.",draft:true},
 invite:{title:"Invitá.",task:"Coordiná con tu patrocinadora e invitá a tres personas.",lesson:"Cómo invitar",link:"https://www.skool.com/teamelites/classroom/eb548f79?md=e98f7524d30848f694c3011edf8a62e9",example:"¡Hola, [nombre]! Me gusta mucho cómo te desenvolvés en lo que hacés. Estoy desarrollando un negocio y pensé en vos. ¿Estás abierta/o a conocer una nueva oportunidad de negocio?",second:"¡Genial! ¿Te gustaría que te comparta un video breve con la presentación? Si te interesa, después conversamos y resolvemos tus dudas.",secondTitle:"Si te dice que sí",draft:true,share:true},
 presentation:{title:"Coordiná tu presentación.",task:"Acordá un horario con tu patrocinadora para que ella presente la oportunidad a tu contacto. Participá de la presentación para aprender.",lesson:"Presentación de negocio",example:"¡Hola! Tengo una persona interesada en conocer la oportunidad. ¿Cuándo podemos coordinar una presentación para que se la compartas? Me gustaría acompañarte y aprender.",exampleTitle:"Mensaje a mi patrocinadora",second:"¡Hola, [nombre]! Me encantaría que conozcas a mi patrocinadora, que me está acompañando en el inicio de mi negocio. Ella te va a presentar la oportunidad y vamos a estar juntos para responder tus dudas. ¿Qué día y horario te queda cómodo?",secondTitle:"Mensaje a mi invitado",draft:true,share:true},
 follow:{title:"Hacé seguimiento.",task:"Retomá una conversación o agendá tu próximo contacto.",lesson:"Seguimiento",example:"¡Hola, [nombre]! ¿Pudiste ver el video que te compartí? Me gustaría saber qué te llamó la atención y si te quedó alguna pregunta.",second:"¡Hola, [nombre]! ¿Te interesaría conocer la oportunidad que te comenté? Si no es tu momento, todo bien.",secondTitle:"Si todavía no respondió",draft:true,share:true},
 routines:{title:"Conocé Contenido.",task:"Explorá una rutina y aprendé a compartir su material.",lesson:"Contenido y comunicación"},
 sales:{title:"Asesorá.",task:"Respondé una consulta o practicá una conversación de asesoramiento.",lesson:"Asesoramiento y ventas",link:assistResources[1][1],example:"¡Hola, [nombre]! ¿Qué te llamó la atención del producto? Contame qué estás buscando y en qué país estás, así te paso la información correcta.",draft:true,share:true},
 team:{title:"Acompañá.",task:"Practicá cómo iniciar a un nuevo socio.",lesson:"Cómo iniciar",link:"https://www.skool.com/teamelites/classroom/eb548f79?md=5f1f5a9a026447cf95463684c06b4f18",example:"¡Bienvenido/a! Empecemos con tu meta y tu lista. Después practicamos tu primera invitación y coordinamos el próximo paso. ¿Qué horario te queda cómodo?",draft:true,share:true},
 strategy:{title:"Tu estrategia.",task:"Elegí Sistema 7 o TikTok y definí tus próximas acciones.",lesson:"Sistema 7 y TikTok",example:"Esta semana voy a dedicar 30 minutos diarios a mi lista, invitaciones y seguimiento.",draft:true}
};
// One slot per task, including the second presentation. Populate with the
// actual short Nu App clips once recorded. Empty values never pretend to play.
const shortLessonVideos={
 "0:0":"","0:1":"","1:0":"","1:1":"","2:0":"","3:0":"","3:1":"","4:0":"","5:0":"","5:1":"","6:0":""
};
function lessonKey(a){
 if(guidedTask&&days[guidedTask.day]?.[1]?.[guidedTask.index]?.[1]===a)return guidedTask.day+":"+guidedTask.index;
 const d=days.findIndex(x=>x[1].some(t=>t[1]===a));
 return d<0?"":d+":"+days[d][1].findIndex(t=>t[1]===a);
}
function lessonBack(){return returnTo==="day"?"detail":returnTo==="journey"?"journey":returnTo==="profile"?"profile":"home"}
function openLesson(a,fromAction=false){
 if(!practice[a])return;
 go("recorrido");
 const g=practice[a],key=lessonKey(a),url=shortLessonVideos[key],root=$("nuJourney");
 const [d,i]=key.split(":").map(Number),title=days[d]?.[1]?.[i]?.[0]||g.title;
 const back=fromAction?"lessonaction:"+a:lessonBack();
 const stage=url?'<video id="v15LessonVideo" class="v15-lesson-video" playsinline preload="metadata" controls aria-label="'+esc(title)+'" src="'+esc(url)+'"></video>':'<div class="v15-lesson-empty"><span class="v15-lesson-play-pending" aria-hidden="true">'+icon("play")+'</span><span>Video pendiente de incorporar</span></div>';
 root.innerHTML='<section class="v15-player v15-immersive-lesson" data-lesson-key="'+esc(key)+'" aria-label="Reproductor de '+esc(title)+'"><header class="v15-lesson-top">'+round(back,"back","Volver",true)+'<span>VIDEO BREVE</span><span class="v15-lesson-top-spacer"></span></header><div class="v15-lesson-stage">'+stage+'</div><div class="v15-lesson-bottom"><div class="v15-lesson-copy"><small>'+(returnTo==="day"?"ETAPA "+(day+1)+" DE 7":"TU INICIO")+'</small><h1>'+esc(title.replace(/\.$/,""))+'.</h1><p>'+(url?"Video de inicio":"Duración prevista · 1–2 min")+'</p></div><div class="v15-lesson-next"><a class="v15-lesson-skool" href="'+esc(g.link||skool+"/classroom")+'" target="_blank" rel="noopener noreferrer" aria-label="Profundizar en Skool">'+skoolWordmark()+'<span>Profundizá</span></a><div class="v15-lesson-next-control">'+round("lessonaction:"+a,"arrow","Ir a la acción",true)+'<small>Ir a la acción</small></div></div></div></section>';
 window.scrollTo?.({top:0,left:0,behavior:"auto"});
}
function shortLesson(a){
 return '<button class="v15-lesson-reopen" type="button" data-v15="lessonplay:'+a+'" aria-label="Volver al video breve"><span class="v15-round light">'+icon("play")+'</span><span>Video breve</span>'+arrow()+'</button>';
}
function training(a){
 const g=practice[a];return '<a class="v15-training-link v15-training-compact" href="'+esc(g.link||skool+"/classroom")+'" target="_blank" rel="noopener noreferrer"><span class="v15-skool-mini">'+skoolWordmark()+'</span><div><strong>Profundizá en Skool</strong><span>'+esc(g.lesson)+(g.link?"":" · Biblioteca")+'</span></div>'+arrow()+'</a>';
}
function messageExample(a){
 const g=practice[a];if(!g.draft)return "";
 if(a==="presentation"){
  return '<details class="v15-practice-fold"><summary><span>'+esc(g.secondTitle)+'</span>'+icon("arrow")+'</summary><div class="v15-practice-fold-body"><textarea id="v15PracticeSecond" data-v15-field="presentationSecond" aria-label="Mensaje a mi invitado" rows="4">'+esc(data.fields.presentationSecond??g.second)+'</textarea>'+shareControls("v15PracticeSecond")+'</div></details>';
 }
 const draftKey=a;
 return '<details class="v15-practice-fold"><summary><span>'+(g.exampleTitle|| (g.share?"Mensaje de ejemplo":"Ver ejemplo"))+'</span>'+icon("arrow")+'</summary><div class="v15-practice-fold-body"><textarea id="v15PracticeDraft" data-v15-field="'+draftKey+'" aria-label="Adaptá el ejemplo a tu situación" rows="5">'+esc(data.fields[draftKey]??g.example)+'</textarea>'+(g.share?shareControls("v15PracticeDraft"):"")+(g.second?'<details class="v15-practice-second"><summary>'+esc(g.secondTitle)+' '+icon("arrow")+'</summary><textarea id="v15PracticeSecond" rows="4" data-v15-field="'+a+'Second" aria-label="Segundo mensaje de ejemplo">'+esc(data.fields[a+"Second"]??g.second)+'</textarea>'+shareControls("v15PracticeSecond")+'</details>':"")+'</div></details>';
}
function goalNoteMarkup(p,i){
 const hint=i===0?'<p class="v15-goal-period">Tu meta para los próximos 30 días</p>':'';
 const guidance=i===0?'<div class="v15-goal-share-hint" id="v15GoalShareHint"><div><p>Compartí tu meta con tu patrocinador para que te guíe en el plan de negocio.</p></div><button type="button" class="v15-goal-image-btn" data-goal-image aria-label="Crear imagen de mi meta" title="Crear imagen de mi meta"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h4l2-3h4l2 3h4a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="3.5"/></svg></button><span class="v15-goal-image-status" role="status"></span></div>':'';
 const placeholder=["Escribí cuánto dinero querés generar y en cuántos días. Por ejemplo, $500.000 en 20 días.","Esto es importante para mí porque…","Me comprometo a…"][i];
 return '<article class="v15-note v15-goal-note v15-goal-note-'+i+'" style="--card:'+colors[[0,1,2][i]]+'"><h2><label for="v15GoalNote'+i+'">'+esc(p)+'</label></h2>'+hint+
   '<textarea id="v15GoalNote'+i+'" data-v15-field="goal'+i+'" rows="3" '+(i===0?'aria-describedby="v15GoalShareHint" ':'')+'placeholder="'+esc(placeholder)+'">'+esc(data.fields["goal"+i])+'</textarea>'+guidance+'</article>';
}
function tool(a){
 if(!practice[a])return;
 go("recorrido");
 const g=practice[a],root=$("nuJourney"),back=returnTo==="day"?"detail":returnTo==="journey"?"journey":returnTo==="profile"?"profile":"home";
 const valid=guidedTask&&guidedTask.day===day&&days[day]?.[1]?.[guidedTask.index]?.[1]===a&&completed===offset(day)+guidedTask.index;
 let content='<div class="v15-practice-title"><h1>'+esc(g.title)+'</h1></div>'+shortLesson(a)+training(a);
 content+='<article class="v15-practice-task v15-task-compact"><small>TU ACCIÓN</small><p>'+esc(g.task)+'</p></article>';
 if(a==="goal")content+='<section class="v15-goal-notes" aria-label="Mis metas">'+prompts.map(goalNoteMarkup).join("")+'</section><p id="v15GoalSaveStatus" class="v15-goal-save-status" role="status">'+(goalsKey()?"Guardado automático en este dispositivo.":"Guardado disponible al identificar tu cuenta.")+'</p>';
 if(a==="contacts")content+='<article class="v15-practice-example v15-task-fields"><h2>Mi lista. <small>'+data.contacts.length+' / 30</small></h2><div class="v15-add"><input id="v15Name" maxlength="100" placeholder="Agregar una persona" aria-label="Nombre" value="'+esc(data.contactDraft)+'">'+round("addcontact","plus","Agregar contacto")+'</div><div class="v15-contact-list">'+data.contacts.map((n,i)=>'<div class="v15-contact"><span>'+esc(n.slice(0,2).toUpperCase())+'</span><strong>'+esc(n)+'</strong>'+round("remove:"+i,"trash","Eliminar contacto",true)+'</div>').join("")+'</div></article>';
 content+=messageExample(a);
 if(a==="sales")content+=assistEntry("sales");
 if(a==="routines")content+='<button class="v15-quick-entry" type="button" data-v15="practicecontent"><span>'+icon("layers")+'</span><div><strong>Abrir Contenido.</strong><small>Explorá tu rutina</small></div>'+arrow()+'</button>';
 if(valid)content+='<div class="v15-task-finish"><div class="v15-unlock-track" style="--slide-progress:0"><span class="v15-unlock-fill" aria-hidden="true"></span><span class="v15-unlock-arrows" aria-hidden="true">'+icon("slideChevron")+icon("slideChevron")+'</span><span class="v15-unlock-end" aria-hidden="true">'+icon("slideUnlock")+'</span><button class="v15-unlock-thumb" type="button" role="slider" data-journey-slide="'+guidedTask.index+'" aria-label="Deslizar para completar la tarea y continuar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span aria-hidden="true">'+journeyLockGlyph()+'</span></button></div><span class="v15-task-feedback" role="status" aria-live="polite">Deslizá para completar</span></div>';
 root.innerHTML=top(names[a]||"Mi negocio",back)+content;
 if(valid)setupJourneySliderV1(root,guidedTask.index,finishJourneyTask);
 if(a==="goal"){
  fitGoalNotes();
  if(typeof requestAnimationFrame==="function")requestAnimationFrame(fitGoalNotes);
 }
}
function finishJourneyTask(i,button){
 if(!guidedTask||guidedTask.day!==day||guidedTask.index!==i||!actionOpen(day,i)||completed!==offset(day)+i)return;
 const finishedDay=day;
 completed++;saveProgress();guidedTask=null;
 button.setAttribute("aria-valuenow","100");button.disabled=true;
 const finish=button.closest(".v15-task-finish");
 const track=button.closest(".v15-unlock-track");if(track){track.classList.remove("is-dragging");track.classList.add("is-unlocked");track.style.setProperty("--slide-progress","1")}
 const stageFinished=dayDone(finishedDay);
 const status=finish?.querySelector('[role="status"]');
 if(status)status.textContent=completed>=total?"Recorrido completado":stageFinished?"Etapa completada":"Tarea completada";
 finish?.classList.add("is-complete");
 home();
 const advance=()=>{
  if(!button.isConnected||!$("view-recorrido")?.classList.contains("active")||completed!==offset(finishedDay)+i+1)return;
  if(completed>=total){journey(finishedDay);return}
  if(finishedDay===1&&i===0){
   day=finishedDay;returnTo="day";go("recorrido");detail();
   const entry=$("nuJourney")?.querySelector('[data-v15="sponsor"]');
   if(entry){entry.focus({preventScroll:true});entry.scrollIntoView({block:"center",behavior:window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches?"auto":"smooth"})}
   return;
  }
  day=dayDone(finishedDay)?finishedDay+1:finishedDay;
  const next=completed-offset(day);returnTo="day";guidedTask={day,index:next};
  openLesson(days[day][1][next][1]);window.scrollTo?.({top:0,behavior:"auto"});
  const heading=$("nuJourney")?.querySelector("h1");
  if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
 };
 const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
 window.setTimeout(advance,stageFinished?1000:reduced?350:500);
}
function video(i){if(!actionOpen(day,i)){detail();return}guidedTask={day,index:i};returnTo="day";openLesson(days[day][1][i][1])}
function openDreamEditor(index=null,slot=null){
 if(!dreamReady||document.getElementById("nuDreamEditor"))return;
 const target=index===null?null:data.dreams[index],current=data,generation=dreamGeneration;
 if(index!==null&&!target)return;
 const dialog=document.createElement("dialog");
 dialog.id="nuDreamEditor";dialog.className="nu-dream-wall nu-dream-editor";
 dialog.setAttribute("aria-labelledby","nuDreamEditorTitle");
 dialog.innerHTML='<div class="nu-dream-wall-head"><h2 id="nuDreamEditorTitle">'+(target?"Editar sueño":"Agregar frase")+'</h2><button type="button" data-close aria-label="Cerrar">×</button></div>'+
  '<form><div data-preview></div><label class="nu-dream-wall-label"><span data-label></span><textarea rows="4" placeholder="Escribí acá…"></textarea></label>'+
  '<div class="nu-dream-editor-actions"><div><button type="submit" aria-label="Guardar" title="Guardar">'+icon("check")+'</button><span>Guardar</span></div><div><button type="button" data-change aria-label="Cambiar foto" title="Cambiar foto">'+icon("image")+'</button><span>Cambiar foto</span></div>'+
  '<div><button type="button" data-delete aria-label="Eliminar" title="Eliminar">'+icon("trash")+'</button><span>Eliminar</span></div></div></form>';
 const input=dialog.querySelector("textarea");
 input.value=target?.text||"";
 dialog.querySelector("[data-label]").textContent=target?.photo?"Nombre o intención (opcional)":"Tu frase";
 if(target?.photo){
  input.closest("label").hidden=true;
  const image=document.createElement("img");image.src=target.photo;image.alt=target.text||"Foto del sueño";
  dialog.querySelector("[data-preview]").append(image);
  if(target.credit?.provider==="pexels"){
   const link=document.createElement("a");link.textContent=target.credit.creator+" / Pexels";
   try {const url=new URL(target.credit.landing);if(url.protocol==="https:"&&["www.pexels.com","pexels.com"].includes(url.hostname))link.href=url.href} catch {}
   link.target="_blank";link.rel="noopener noreferrer";dialog.querySelector("[data-preview]").append(link);
  }
 }else dialog.querySelector("[data-change]").parentElement.hidden=true;
 const valid=()=>current===data&&generation===dreamGeneration&&account()===owner&&(!target||data.dreams.includes(target));
 const remove=dialog.querySelector("[data-delete]");
 remove.parentElement.hidden=!target;
 dialog.querySelector("[data-close]").onclick=()=>dialog.close();
 dialog.querySelector("form").onsubmit=e=>{
  e.preventDefault();if(!valid())return;
  if(!target?.photo&&!input.value.trim()){input.focus();return}
  if(target)target.text=input.value.trim();
  else {
   data.dreams.push({text:input.value.trim(),photo:"",...(slot?{slot}:{})});
   assignDreamSlots();
  }
  queueDreamSave(true);dialog.close();dreams();
 };
 dialog.querySelector("[data-change]").onclick=()=>{
  if(!valid()||!target)return;
  target.text=input.value.trim();const i=data.dreams.indexOf(target);
  queueDreamSave(true);dialog.close();dreams();chooseDreamPhotos(i);
 };
 remove.onclick=async()=>{
  if(!valid()||!target||!await window.NuDialogs.confirm("¿Eliminar este elemento del mapa?"))return;
  if(!valid()||!dialog.open)return;
  data.dreams.splice(data.dreams.indexOf(target),1);assignDreamSlots();queueDreamSave(true);dialog.close();dreams();
 };
 document.body.append(dialog);dialog.addEventListener("close",()=>dialog.remove(),{once:true});dialog.showModal();
}
function templatePosition(cell){
 return "grid-column:"+(cell.col+1)+" / span "+cell.cols+";grid-row:"+(cell.row+1)+" / span "+cell.rows;
}
function templateThumbnail(id){
 const layout=window.NuDreamBoard.templateLayout(id);
 const size=window.NuDreamBoard.boardSize(id);
 return '<span class="nu-dream-thumb" data-vision-layout="'+String(id==="vision")+'" aria-hidden="true" style="--cols:'+layout.columns+';--rows:'+layout.rows+';--wall-ratio:'+size.width+' / '+size.height+'">'+layout.cells.map(cell=>{
  const photo=cell.id[0]==="p",tone=Number(cell.id.slice(1))%3;
  const art=photo?'<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><circle cx="'+(tone===1?68:28)+'" cy="28" r="13"/><path d="M0 83 35 43 61 70 79 51 100 72V100H0Z"/></svg>':'<i></i><i></i><i></i>';
  return '<span class="nu-dream-thumb-tile '+(photo?"photo":"quote")+' tone-'+tone+'" style="'+templatePosition(cell)+'">'+art+'</span>';
 }).join("")+'</span>';
}
function templateChooser(){return ""}
function selectDreamTemplate(id){
 if(!dreamReady||!window.NuDreamBoard.isTemplate(id))return;
 dreamTemplate=id;dreamChoosing=false;dreamTemplateConfirmed=true;dreams();
 window.scrollTo?.({top:0,behavior:"auto"});
 if(dreamCanSave&&dreamOwnerId){
  const generation=dreamGeneration;
  window.NuDreamBoard.saveBoardSettings(dreamOwnerId,id).catch(()=>{
   if(generation===dreamGeneration)dreamMessage("No se pudo guardar la plantilla en este dispositivo.");
  });
 }
}
function dreamTile(index,cell=null){
 const item=index===null?null:data.dreams[index],slot=cell?.id;
 const photo=slot?slot[0]==="p":Boolean(item?.photo);
 const label=item?.text?.trim()||(photo?"Foto del sueño":"Frase");
 const position=cell?templatePosition(cell):"";
 const tone=Number(slot?.slice(1)||0)%3;
 if(!item){
  return '<button type="button" class="nu-dream-slot empty '+(photo?"photo":"quote")+' tone-'+tone+'" style="'+position+'" data-vision-slot="'+(slot||"")+'" data-v15="dreamslot:'+slot+'" aria-label="Agregar '+(photo?"foto":"frase")+' '+(Number(slot.slice(1))+1)+'">'+
   icon(photo?"plus":"spark")+'</button>';
 }
 return '<button type="button" class="nu-dream-slot '+(photo?"photo":"quote")+' tone-'+tone+'" style="'+position+'" data-vision-slot="'+(slot||"")+'" data-v15="dreamedit:'+index+'" aria-label="Editar '+esc(label)+'">'+
  (photo?'<img src="'+esc(item.photo)+'" alt="">':'<span>'+esc(label)+'</span>')+'</button>';
}
// The sample photos are presentation only. Personal photos remain in IndexedDB.
function dreamOverview(){
 const root=$("nuDreams");
 const personal=data.dreams.filter(n=>n.photo||n.text?.trim()).slice(0,3);
 const examples=["default-paris","default-flight","default-santorini"];
 const tiles=Array.from({length:3},(_,i)=>{
  if(personal[i]&&!personal[i].photo)return '<span class="nu-feature-quote">'+esc(personal[i].text)+'</span>';
  const src=personal.length?(personal[i]?.photo||""):dreamFeatureAssets+examples[i]+".webp";
  return src?'<img src="'+esc(src)+'" alt="" loading="eager">':'<span class="nu-feature-placeholder">'+icon("spark")+'</span>';
 }).join("");
 const action=(id,label)=>'<button type="button" class="nu-feature-hit" data-v15="'+id+'" aria-label="'+label+'" title="'+label+'"><span class="nu-feature-arrow" aria-hidden="true">'+icon("arrow")+'</span></button>';
 root.innerHTML='<div class="v15-top nu-feature-heading" data-dream-overview><h1>Mapa de sueños</h1></div>'+
  '<section class="nu-feature-cards" aria-label="Viaje y sueños">'+
  '<article class="nu-feature-card nu-feature-trip"><img class="nu-feature-trip-image" src="'+esc(dreamFeatureAssets+"viaje-exito-tarjeta.png")+'" alt="Nu Skin Viaje de Éxito">'+
  action("travel","Abrir Viaje de Éxito")+'</article>'+
  '<article class="nu-feature-card nu-feature-dream">'+(personal.length?'<div class="nu-feature-mosaic" aria-hidden="true">'+tiles+'</div>':'<img class="nu-feature-dream-cover" src="'+esc(dreamFeatureAssets+"mis-suenos-collage.webp")+'" alt="">')+
  '<div class="nu-feature-copy">'+(personal.length?'<span>Mi mapa personal</span>':'')+'<h2>Mis sueños</h2></div>'+action("dreamboard","Abrir Mis sueños")+'</article></section>';
}
function dreams(){
 window.NuTripPlayer?.destroy();
 checkOwner();
 if(dreamSection==="board")dreamEditor();else dreamOverview();
}
function dreamPexelsCredits(){
 const credits=data.dreams.filter(n=>n.photo&&n.credit?.provider==="pexels").map(n=>{
  try{
   const url=new URL(n.credit.landing);
   if(url.protocol!=="https:"||!["www.pexels.com","pexels.com"].includes(url.hostname))return "";
   return '<a href="'+esc(url.href)+'" target="_blank" rel="noopener noreferrer">'+esc(n.credit.creator||"Fotógrafo")+' / Pexels</a>';
  }catch{return ""}
 }).filter(Boolean);
 return credits.length?'<div class="nu-pexels-credits"><span>Fotos de Pexels</span>'+credits.join(" · ")+'</div>':"";
}
// Measure the space that the editor can actually use, not the wallpaper pixels.
function fitDreamPreview(){
 const view=document.getElementById("view-suenos");
 if(!view?.classList.contains("active"))return;
 const board=view.querySelector(".nu-dream-template-board");
 const actions=view.querySelector(".nu-dream-board-actions");
 if(!board||!actions)return;
 const rect=board.getBoundingClientRect(), actionRect=actions.getBoundingClientRect();
 if(!rect.width)return;
 const vh=window.visualViewport?.height||window.innerHeight;
 const nav=document.querySelector("#app .bottom-nav");
 const navTop=nav?.getBoundingClientRect().top;
 const lower=Number.isFinite(navTop)&&navTop>0?Math.min(navTop,vh):vh-84;
 const pageTop=rect.top+(window.scrollY||0);
 const actionsSpace=Math.max(0,actionRect.bottom-rect.bottom);
 const height=Math.max(220,Math.min(460,Math.floor(vh*.52),Math.floor(lower-pageTop-actionsSpace-26)));
 board.style.setProperty("--dream-fit-height",height+"px");
}
function dreamEditor(){
 checkOwner();
 const root=$("nuDreams"),hasPexels=data.dreams.some(n=>n.credit?.provider==="pexels");
 const layout=window.NuDreamBoard?.templateLayout(dreamTemplate);
 const size=window.NuDreamBoard?.boardSize(dreamTemplate)||{width:1080,height:1920};
 const photos=window.NuDreamBoard?.wallpaperItems(data.dreams,dreamTemplate).filter(Boolean).length||0;
 let board="";
 if(!dreamReady)board='<p role="status">Cargando tu mapa…</p>';
 else if(layout&&!dreamChoosing&&(dreamTemplateConfirmed||data.dreams.length)){
  const slots=window.NuDreamBoard.assignSlots(data.dreams,dreamTemplate);
  const indices=new Map(slots.map((slot,i)=>[slot,i]).filter(([slot])=>slot!=="extra"));
  const extra=slots.map((slot,i)=>slot==="extra"?i:-1).filter(i=>i>=0);
  board='<section class="nu-dream-map" data-dream-board-map><div class="nu-dream-map-intro"><p>Tocá un espacio para agregar o cambiar una foto.</p></div>'+
   '<div class="nu-dream-template-board" data-vision-layout="'+String(dreamTemplate==="vision")+'" style="--cols:'+layout.columns+';--rows:'+layout.rows+';--wall-ratio:'+size.width+' / '+size.height+';--wall-aspect:'+(size.width/size.height)+'">'+layout.cells.map(cell=>dreamTile(indices.get(cell.id)??null,cell)).join("")+
    window.NuDreamBoard.visionArtwork()+'</div>'+
   '<div class="nu-dream-board-actions">'+
   (indices.size<layout.cells.length?'<div class="nu-feature-labelled">'+round("dreamphotos","image","Agregar fotos",true)+'<span>Agregar fotos</span></div>':"")+
   '<div class="nu-feature-labelled"><button type="button" class="v15-round light" data-v15="dreamwall" aria-label="Crear fondo" title="Crear fondo"'+(photos?'':' disabled')+'>'+icon("layers")+'</button><span>Crear fondo</span></div></div>'+
   (extra.length?'<details class="nu-dream-archive"><summary>Elementos anteriores</summary><div class="nu-dream-extra">'+extra.map(i=>dreamTile(i)).join("")+'</div></details>':"")+
   dreamPexelsCredits()+
   (hasPexels?'<p class="nu-pexels-note">Las fotos de Pexels se guardan en tu mapa. Para crear un fondo, usá tus fotos propias.</p>':"")+'</section>';
 }
 root.innerHTML=top("Mapa de sueños","dreams")+
  '<div class="v15-top" data-dream-board-map><h1>Mis sueños</h1></div>'
  +(dreamReady?templateChooser():"")+board+
  '<small id="nuDreamStorage" class="v15-dream-board-storage" role="status">'+(dreamStorage==="device"?"Guardado en este dispositivo.":"El mapa está disponible durante esta sesión.")+'</small>'+
  '<p id="nuDreamMessage" role="status"></p><section class="nu-dream-saved" id="nuSavedDreamWalls" aria-label="Mis fondos guardados"></section>';
 window.NuDreamBoard?.mountVisionContrast(root.querySelector(".nu-dream-template-board"));
 renderSavedDreamWalls();
 window.requestAnimationFrame?.(fitDreamPreview);
}

function travelMedia(){
 const card=(id,region,destination,poster)=>'<article class="nu-trip-clip"><div class="nu-trip-clip-thumb" data-trip-poster="'+id+'">'+(poster?'<img src="'+esc(poster)+'" alt="">':'')+'</div>'+
  '<div class="nu-trip-clip-copy"><strong>Viaje de Éxito '+region+'</strong><small>'+destination+'</small></div>'+
  round("travelplay:"+id,"play","Reproducir video de "+region,true)+'</article>';
 return '<section class="nu-trip-clips" aria-label="Videos del viaje"><h2>Videos del viaje.</h2>'+
  card("spring","LATAM","Orlando, Florida 2027",dreamFeatureAssets+"orlando-fondo.jpg")+
  card("far","Europa","Shanghái 2026","https://i.ytimg.com/vi/"+tripVideos.far.id+"/mqdefault.jpg")+'</section>';
}
function travelWallpaper(){
 const url=dreamFeatureAssets+"orlando-fondo.jpg";
 return '<section class="nu-trip-wallpaper" aria-label="Fondo de pantalla de Orlando"><h2>Fondo de pantalla.</h2><div class="nu-trip-wallpaper-card"><img src="'+esc(url)+'" alt="Fondo de pantalla de Orlando con el castillo y fuegos artificiales" loading="lazy"><div><strong>Orlando 2027</strong><p>Guardá la imagen en tu celular.</p><a href="'+esc(url)+'" download="Orlando-fondo-de-pantalla.jpg" aria-label="Descargar fondo de pantalla de Orlando">Descargar</a></div></div></section>';
}
function travelWatch(id){
 if(!Object.hasOwn(tripVideos,id))return;
 const video=tripVideos[id],title=video.title,isFacebook=id==="spring";
 const destination=isFacebook?"Orlando, Florida 2027":"Shanghái 2026";
 const poster=isFacebook?dreamFeatureAssets+"orlando-fondo.jpg":"https://i.ytimg.com/vi/"+video.id+"/mqdefault.jpg";
 window.NuTripPlayer?.destroy();
 travelPlaying=id;dreamSection="tripwatch";
 const facebookPlayer="https://www.facebook.com/plugins/video.php?href="+encodeURIComponent(video.url||"")+"&show_text=0&width=560&autoplay=1";
 const stage=isFacebook?
  '<iframe class="nu-trip-native" src="'+esc(facebookPlayer)+'" title="'+esc(title)+'" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowfullscreen></iframe>':
  window.NuTripPlayer?'<div class="nu-trip-player" data-trip-player style="--trip-poster:url('+poster+')"></div>':
  '<iframe class="nu-trip-native" src="https://www.youtube-nocookie.com/embed/'+video.id+'?autoplay=1&amp;playsinline=1" title="'+esc(title)+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>';
 const external=isFacebook?video.url:"https://www.youtube.com/watch?v="+video.id;
 const service=isFacebook?"Facebook":"YouTube";
 $("nuDreams").innerHTML='<section class="nu-trip-lesson" aria-label="Reproductor de '+esc(title)+'">'+
  '<header class="nu-trip-lesson-top">'+round("travelback","back","Volver al Viaje de Éxito",true)+'<span>VIDEO DEL VIAJE</span><i aria-hidden="true"></i></header>'+
  '<div class="nu-trip-lesson-stage">'+stage+'</div>'+
  '<div class="nu-trip-lesson-copy"><small>VIAJE DE ÉXITO '+(isFacebook?"LATAM":"EUROPA")+'</small><h1>'+esc(destination)+'</h1><p>Video oficial · '+esc(video.channel)+'</p>'+
  '<a class="nu-trip-external" href="'+esc(external)+'" target="_blank" rel="noopener noreferrer" aria-label="Abrir en '+service+'" title="Abrir en '+service+'">'+icon("arrow")+'</a></div></section>'+
  (isFacebook?travelWallpaper():"");
 const host=$("nuDreams")?.querySelector?.("[data-trip-player]");
 if(host&&window.NuTripPlayer&&!isFacebook)window.NuTripPlayer.mount(host,{id:video.id,title:title+" · "+video.channel});
 window.scrollTo?.({top:0,behavior:"auto"});
}
function travelBack(){
 const id=travelPlaying;travel();
 const button=$("nuDreams")?.querySelector?.('[data-v15="travelplay:'+id+'"]');
 button?.focus?.({preventScroll:true});button?.scrollIntoView?.({block:"nearest"});
}
const routePoint=p=>{const t=Math.max(0,Math.min(1,p/100));return {x:15+290*t,y:32-13*Math.sin(2*Math.PI*t),angle:Math.atan2(-26*Math.PI*Math.cos(2*Math.PI*t),290)*180/Math.PI}};
const routeTransform=p=>{const q=routePoint(p);return "translate("+q.x.toFixed(2)+"px,"+q.y.toFixed(2)+"px) rotate("+q.angle.toFixed(2)+"deg)"};
const routePath=Array.from({length:61},(_,i)=>{const q=routePoint(i/60*100);return (i?"L":"M")+q.x.toFixed(2)+" "+q.y.toFixed(2)}).join(" ");
const planeIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-8l5-3V8l-9 2-5-7H5l3 8-4 2-2-1H0l2 4-2 4h2l2-1 4 1-3 8h3l5-7 4 1Z" transform="translate(1 -2) scale(.86)"/></svg>';
function pointsCard(previous=null){
 const p=data.travel.points,s=pointStats(),pct=Math.round(s.pct),from=previous===null?s.pct:previous;
 const history=p.entries.slice().reverse().map(e=>'<div class="v15-ledger-row"><span class="v15-flight-history-icon">'+icon("check")+'</span><div><span>Puntos conseguidos</span>'+(e.date?'<small>'+esc(e.date)+'</small>':"")+'</div><strong>−'+pointsFormat(e.amount/100)+' PE</strong></div>').join("");
 return '<article class="v15-flight-card"><div class="v15-flight-photo"><span class="v15-flight-country">Referencia visual · Punta Cana</span><h2>Mi seguimiento</h2></div><div class="v15-flight-data"><div class="v15-flight-metrics"><div class="v15-flight-ring" role="progressbar" aria-label="Porcentaje del saldo inicial descontado" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43" fill="none" stroke="#d5e4e4" stroke-width="7"/><circle id="v15FlightRing" cx="50" cy="50" r="43" fill="none" stroke="#528a89" stroke-width="7" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="'+(100-from)+'" transform="rotate(-90 50 50)"/></svg><div><strong>'+ (s.ready?pct+"%":"—")+'</strong><small>de avance</small></div></div><div class="v15-flight-balance"><strong id="v15PointsMissing">'+(s.ready?pointsFormat(s.missing):"—")+'</strong><span>puntos para llegar.</span></div></div><svg class="v15-flight-route" viewBox="0 0 320 64" aria-hidden="true"><path d="'+routePath+'" fill="none" stroke="#b7c9c5" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="2 6"/><path id="v15FlightTrail" d="'+routePath+'" fill="none" stroke="#528a89" stroke-width="2.5" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="'+(100-from)+'"/><circle cx="15" cy="32" r="5" fill="#528a89"/><circle cx="305" cy="32" r="7" fill="#ed9d7b"/><g id="v15FlightPlane" style="transform:'+routeTransform(from)+'"><path d="M-13-2 0-2 -5-12 -1-12 7-2 13-2Q18 0 13 2L7 2 -1 12 -5 12 0 2 -13 2 -16 6 -19 6 -17 0 -19-6 -16-6Z" fill="#355b61" stroke="#f7fcfc" stroke-width=".8"/></g></svg><div class="nu-flight-action"><span>'+(s.ready?"Descontar puntos":"Definir mis puntos pendientes")+'</span>'+round("pointspanel",s.ready?"check":"arrow",s.ready?"Descontar puntos":"Definir mis puntos pendientes",true)+'</div><p id="v15PointsMessage" role="status">'+(s.ready&&s.missing===0?"¡Llegaste a cero! Verificá los demás requisitos oficiales.":"")+'</p></div></article><p class="v15-flight-credit">Foto de referencia · <a href="https://commons.wikimedia.org/wiki/File:Punta_Cana.jpg" target="_blank" rel="noopener noreferrer">Ben Kucinski</a> · <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener noreferrer">CC BY 2.0</a> · recorte visual</p>'+
 (s.ready?'<section class="v15-ledger-history"><div class="v15-ledger-heading"><h2>Mis avances.</h2>'+(p.entries.length?'<span class="nu-feature-labelled"><button type="button" class="v15-ledger-undo" data-v15="pointsundo" aria-label="Deshacer último" title="Deshacer último">'+icon("back")+'</button><span>Deshacer</span></span>':"")+'</div>'+(history||'<p class="v15-assist-intro">Tus descuentos aparecerán acá.</p>')+'<div class="nu-feature-labelled"><button type="button" class="v15-ledger-reset" data-v15="pointsreset" aria-label="Reiniciar saldo" title="Reiniciar saldo">'+icon("trash")+'</button><span>Reiniciar saldo</span></div></section>':"")+'<small id="v15PointsStorage" class="v15-flight-storage">Registro manual · Guardado en este dispositivo.</small>';
}
function openPointsPanel(){
 const s=pointStats(),id=s.ready?"v15NewPoints":"v15InitialPoints";
 let dialog=$("v15PointsDialog");if(dialog?.open)return;
 if(dialog)dialog.remove();
 dialog=document.createElement("dialog");dialog.id="v15PointsDialog";dialog.className="v15-points-dialog";dialog.setAttribute("aria-labelledby","v15PointsDialogTitle");
 dialog.innerHTML='<div class="v15-sheet-grabber"></div><div class="v15-sheet-header"><h2 id="v15PointsDialogTitle">'+(s.ready?"Descontar puntos.":"Mi punto de partida.")+'</h2><button type="button" class="v15-round light" data-v15="pointsclose" aria-label="Cerrar">'+icon("back")+'</button></div><p>'+(s.ready?"Registrá únicamente los nuevos PE de tu oficina virtual.":"Ingresá cuántos PE te faltan hoy según tu oficina virtual.")+'</p>'+(s.ready?'<div class="v15-point-presets">'+[5,10,20].map(n=>'<div><button type="button" data-v15="pointspreset:'+n+'" aria-label="Sumar '+n+' puntos" title="Sumar '+n+' puntos" aria-pressed="false">'+icon("plus")+'</button><span>+'+n+' PE</span></div>').join("")+'</div>':"")+'<form id="v15PointsForm"><label class="v15-ledger-label" for="'+id+'">'+(s.ready?"Nuevos puntos conseguidos":"Puntos pendientes")+'</label><input id="'+id+'" type="number" inputmode="decimal" min="'+(s.ready?".01":"0")+'" max="1000000" step=".01" required placeholder="0" aria-describedby="v15PointsPanelError"><p id="v15PointsPanelError" role="status"></p><div class="nu-feature-labelled"><button type="submit" class="v15-ledger-button" aria-label="'+(s.ready?"Actualizar":"Guardar")+'" title="'+(s.ready?"Actualizar":"Guardar")+'">'+icon("check")+'</button><span>'+(s.ready?"Actualizar":"Guardar")+'</span></div></form>';
 document.body.append(dialog);
 dialog.addEventListener("close",()=>{dialog.remove();document.querySelector('[data-v15="pointspanel"]')?.focus({preventScroll:true})},{once:true});
 dialog.addEventListener("click",e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 dialog.querySelector("form").addEventListener("submit",e=>{e.preventDefault();checkOwner();pointsAction(s.ready?"pointsdeduct":"pointsstart")});
 dialog.showModal();
}
function pointsError(msg,id){
 const el=$("v15PointsPanelError"),input=$(id);if(el)el.textContent=msg;if(input){input.setAttribute?.("aria-invalid","true");input.focus?.()}
}
function renderFlight(previous=null,message="",saved=true,scrollTop=0,region=null){
 window.NuTripPlayer?.destroy();
 dreamSection="qualification";
 const root=$("nuDreams");
 const open=new Set(Array.from(root.querySelectorAll("[data-trip-qual][open]"),el=>el.dataset.tripQual));
 if(region)open.add(region);
 const panel=(id,title,body)=>'<details class="v15-qual-part nu-trip-qual-region" data-trip-qual="'+id+'" style="--qual-color:#dce6e8"'+(open.has(id)?" open":"")+'><summary><span>'+title+'</span><span class="v15-qual-chevron" aria-hidden="true">'+icon("arrow")+'</span></summary><div class="nu-trip-qual-body">'+body+'</div></details>';
 root.innerHTML=top("Viaje de Éxito","travel")+'<h1>Cómo calificar.</h1>'+
  panel("latam","LATAM",pointsCard(previous)+travelQualification())+
  panel("europe","Europa y África",europeQualificationContent());
 window.scrollTo?.({top:scrollTop,behavior:"auto"});
 const msg=$("v15PointsMessage"),storage=$("v15PointsStorage");
 if(msg&&message)msg.textContent=message;
 if(storage&&!saved)storage.textContent="Registro manual · Solo disponible durante esta sesión.";
 if(previous!==null){
  const animate=()=>{const s=pointStats(),ring=$("v15FlightRing"),trail=$("v15FlightTrail"),plane=$("v15FlightPlane");ring?.setAttribute("stroke-dashoffset",String(100-s.pct));trail?.setAttribute("stroke-dashoffset",String(100-s.pct));if(plane)plane.style.transform=routeTransform(s.pct)};
  if(typeof requestAnimationFrame==="function")requestAnimationFrame(()=>requestAnimationFrame(animate));else animate();
 }
}
async function pointsAction(action){
 const p=data.travel.points,previous=pointStats().pct, startOwner=owner, startGeneration=dreamGeneration;
 if(action==="pointsstart"||action==="pointsdeduct"){
  if(action==="pointsstart"&&p.initial!==null||action==="pointsdeduct"&&p.initial===null)return;
  const id=action==="pointsstart"?"v15InitialPoints":"v15NewPoints",t=$(id),n=pointCents(t?.value);
  if(n===null||t?.validity?.badInput||(action==="pointsdeduct"&&n===0)){pointsError(action==="pointsstart"?"Ingresá un saldo válido, igual o mayor a cero.":"Ingresá los nuevos PE, mayores a cero (hasta dos decimales).",id);return}
  if(action==="pointsstart"){p.initial=n;p.entries=[]}
  else{if(p.entries.length>=1000){pointsError("Alcanzaste el límite de registros de este dispositivo. Revisá tu saldo antes de reiniciarlo.",id);return}p.entries.push({amount:n,date:new Date().toLocaleDateString("es-AR")})}
 }else if(action==="pointsundo"){
  if(!p.entries.length)return;p.entries.pop();
 }else if(action==="pointsreset"){
  if(p.initial===null||!await window.NuDialogs.confirm("¿Reiniciar tu saldo? Se eliminará el historial de descuentos de este viaje.",{actionLabel:"Reiniciar"}))return;
  if(startOwner!==owner||startGeneration!==dreamGeneration||p!==data.travel.points)return;
  p.initial=null;p.entries=[];
 }else return;
 const saved=saveTravelPoints(),oldScroll=window.scrollY||0;
 const dialog=$("v15PointsDialog");if(dialog?.open)dialog.close();
 const message=action==="pointsundo"?"Último descuento deshecho.":action==="pointsdeduct"&&pointStats().missing>0?"¡Cada vez más cerca!":"";
 renderFlight(action==="pointsdeduct"||action==="pointsundo"?previous:null,message,saved,action==="pointsreset"?0:oldScroll);
}
function qualificationEntry(){
 return '<div class="v15-qual-entry"><span class="v15-qual-entry-copy"><strong>Cómo calificar.</strong><small>Requisitos LATAM y Europa</small></span>'+round("qualification","arrow","Abrir requisitos",true)+'</div>';
}
function qualification(region=null){
 checkOwner();
 renderFlight(null,"",true,0,region);
}
function travelQualification(){
 const rows=(items)=>items.map(([label,value])=>'<div class="v15-qual-row"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong></div>').join("");
 const part=(title,items,color)=>'<details class="v15-qual-part" style="--qual-color:'+color+'"><summary><span>'+title+'</span><span class="v15-qual-chevron" aria-hidden="true">'+icon("arrow")+'</span></summary><div class="v15-qual-rows">'+rows(items)+'</div></details>';
 return '<section class="v15-qualification" aria-label="Requisitos de calificación"><h2>Requisitos.</h2><article class="v15-qual-intro"><span class="v15-qual-eyebrow">Guía orientativa</span><h3>Puntos de Éxito.</h3><p>Según el material interno, la calificación cierra el 31 de diciembre de 2026.</p><p class="v15-qual-note">Resumen orientativo de los materiales del equipo. Reglas, objetivos personales, elegibilidad y fechas pendientes de confirmación con los términos oficiales de Nu Skin vigentes para tu mercado.</p></article>'+
 part("Puntos por volumen y liderazgo", [["Volumen: desde Representante de Marca","500 pts = 1 PE"],["Representante de Marca","4 PE"],["Oro","8 PE"],["Lapis","12 PE"],["Rubí","20 PE"],["Esmeralda","28 PE"],["Diamante","36 PE"],["Diamante Azul","52 PE"]],"#e3e9df")+
 part("Bono por creador",[["Afiliado Estrella nuevo (primeros 6 meses)","500 SV = 1 PE"],["Creador LOI: nuevo LOI de primera vez, con 1.000 en L1 según los apuntes","2 PE"]],"#f0e1ce")+
 part("Puntos por crecimiento",[["Nuevo RM en G1, primera vez, al mantener 2.000","6 PE"],["Nuevo Rubí directo por primera vez, con volumen indicado de 10.000","10 PE"]],"#e9dcd7")+
 part("Líneas de poder",[["5.000 de volumen","1 PE"],["10.000 de volumen","2 PE"],["20.000 de volumen","4 PE"],["30.000 de volumen","6 PE"],["40.000 de volumen","8 PE"]],"#dce6e8")+
 '<div class="v15-qual-official"><p>La meta de puntos, los requisitos de título y las condiciones para asistir deben consultarse en el programa oficial de cada cuenta. Calificar no está garantizado.</p><div class="nu-feature-labelled"><a href="https://www.nuskin.com/es_AR/office/Office-Library/business_materials.html" target="_blank" rel="noopener noreferrer" aria-label="Consultar Nu Skin" title="Consultar Nu Skin">'+icon("arrow")+'</a><span>Consultar Nu Skin</span></div><small>Oficina virtual → Recursos → Programas → Viajes de Éxito. Resumen revisado el 18/12/2026; no sustituye el reglamento.</small></div></section>';
}



const unifiedTravelNotes=new WeakSet();
function unifyTravelNotes(){
 const fields=data.fields;if(unifiedTravelNotes.has(fields))return;
 unifiedTravelNotes.add(fields);
 for(const [primary,previous] of [["travelGoal","europeTravelGoal"],["travelAction","europeTravelAction"]]){
  const a=String(fields[primary]||""),b=String(fields[previous]||"");
  if(b.trim()&&a.trim()!==b.trim())fields[primary]=a.trim()?a+"\n\n"+b:b;
 }
}
function travel(){
 window.NuTripPlayer?.destroy();travelPlaying="";dreamSection="trips";unifyTravelNotes();
 $("nuDreams").innerHTML=top("Mapa de sueños","dreams")+'<h1>Viaje de Éxito.</h1>'+
  travelMedia()+qualificationEntry()+
  '<article class="v15-write" style="--card:'+colors[2]+'"><h2>Visualizalo.</h2>'+field("travelGoal","¿Qué significa para vos ganar este viaje?")+'</article>'+
  '<article class="v15-write" style="--card:'+colors[1]+'"><h2>Mi próximo paso.</h2>'+field("travelAction","¿Qué podés hacer hoy?")+'</article>';
}
function europeQualificationContent(){
 return '<section class="v15-qualification" aria-label="Requisitos We Go Far Europa y África">'+
 '<article class="v15-qual-intro"><span class="v15-qual-eyebrow">Europa y África · 2026</span><h3>We Go Far · Shanghái.</h3><p>Período publicado del 1 de julio de 2025 al 31 de julio de 2026. La calificación de esta edición ya cerró.</p></article>'+
 '<details class="v15-qual-part" style="--qual-color:#e3e9df"><summary><span>Título base y objetivo</span><span class="v15-qual-chevron" aria-hidden="true">'+icon("arrow")+'</span></summary><div class="v15-qual-rows"><p>El título base depende del historial de viajes y títulos de la cuenta. Para la vía Rubí a Diamante Azul se requiere cobrar un título superior al base, como mínimo Rubí.</p></div></details>'+
 '<details class="v15-qual-part" style="--qual-color:#dce6e8"><summary><span>Meses y volumen</span><span class="v15-qual-chevron" aria-hidden="true">'+icon("arrow")+'</span></summary><div class="v15-qual-rows"><p>Seis meses con el título objetivo, incluidos junio de 2026. En esos meses se requieren 3.000 GSV, incluidos 250 DCSV o volumen L1 según el plan aplicable, y los equipos de liderazgo exigidos para el título.</p></div></details>'+
 '<details class="v15-qual-part" style="--qual-color:#f0e1ce"><summary><span>Vía Team Elite</span><span class="v15-qual-chevron" aria-hidden="true">'+icon("arrow")+'</span></summary><div class="v15-qual-rows"><p>La vía Team Elite tiene condiciones propias. Incluye seis equipos de liderazgo calificados, volumen mensual y una condición adicional de crecimiento o afiliados calificados. Consultá los términos para el detalle.</p></div></details>'+
 '<div class="v15-qual-official"><p>Aplican requisitos de residencia, registro y elegibilidad del mercado. La aprobación depende de Nu Skin.</p>'+
 '<a href="https://www.nuskin.com/content/dam/eu-library/office/inspire/incentive-trips/we-go-far-success-trip-2026-t-en.pdf" target="_blank" rel="noopener noreferrer">Términos oficiales 2026</a>'+
 '<p><a href="https://www.nuskin.com/content/dam/eu-library/office/inspire/incentive-trips/we-go-far-success-trip-2026-ppt-en.pdf" target="_blank" rel="noopener noreferrer">Presentación oficial de calificación</a></p></div></section>';
}
const nuCommunityInstagramUrl = "https://www.instagram.com/nu.comunidad/";
function communityInstagramCard(){
  return '<a class="v15-action v15-instagram" style="--card:'+colors[1]+'" href="'+nuCommunityInstagramUrl+'" target="_blank" rel="noopener noreferrer" aria-label="Abrir Instagram de Nu Comunidad">'+icon("instagram")+'<strong>Instagram</strong><small>Nu Comunidad</small></a>';
}
function tripImageCredits(){return "<details class=\"nu-trip-image-credits\"><summary>Créditos de imagen</summary><p>Foto de referencia de Punta Cana · <a href=\"https://commons.wikimedia.org/wiki/File:Punta_Cana.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">Ben Kucinski</a> · <a href=\"https://creativecommons.org/licenses/by/2.0/\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY 2.0</a> · recorte visual</p><p>Fotos de Mis sueños · París, <a href=\"https://commons.wikimedia.org/wiki/File:Eiffel_Tower_viewed_from_Jardins_du_Trocad%C3%A9ro_flower_beds,_Paris.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">ItsNyoty</a> · <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>. Vuelo al atardecer, <a href=\"https://commons.wikimedia.org/wiki/File:SUNSETgigKLM-PHBHE020916hbs-0213.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">Helio Bastos Salmon</a> · <a href=\"https://creativecommons.org/publicdomain/zero/1.0/\" target=\"_blank\" rel=\"noopener noreferrer\">CC0</a>. Santorini, <a href=\"https://commons.wikimedia.org/wiki/File:White_houses_of_Oia_on_Santorini_(52181448879).jpg\" target=\"_blank\" rel=\"noopener noreferrer\">Radek Kucharski</a> · <a href=\"https://creativecommons.org/licenses/by/2.0/\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY 2.0</a>. Imágenes redimensionadas y recortadas visualmente.</p></details>";}
function profile(){checkOwner();$("nuProfile").innerHTML='<div class="v15-profile-head"><button class="v15-avatar" data-v15="editprofile" aria-label="Editar perfil">'+avatar()+'</button><span class="v15-profile-name">'+esc(profileName())+'</span></div><h1>Mi perfil.</h1><p class="v15-profile-country">'+esc(getRoutineProfile()?.country||"")+'</p><button type="button" class="v15-edit-profile" data-v15="editprofile">Editar perfil '+icon("arrow")+'</button><div class="v15-actions">'+communityInstagramCard()+button("goal","Metas",0,"target")+button("dreams","Mapa de sueños",2,"spark")+button("iris","Iris",3)+button("favorites","Respuestas guardadas",4)+(window.NuProducts?.profileCard()||"")+(isJourneyDemoHost()?button("journeydemo","Reiniciar Tu inicio (prueba)",0,"target")+(isJourneyDemo()?button("journeydemoexit","Salir de la prueba",0,"back"):""):"")+'</div><p class="v15-status">'+(isJourneyDemo()?"Modo de prueba activo en este dispositivo. Tu avance guardado está protegido.":"El avance se sincroniza con tu cuenta.")+' Las notas, la lista de contactos y la foto de perfil se guardan en este dispositivo. El mapa de sueños se guarda en este dispositivo cuando el almacenamiento está disponible.</p>'+tripImageCredits()+sk()}
function photo(target){if(target?.startsWith("d")){chooseDreamPhotos(Number(target.slice(1)));return}const input=document.createElement("input");input.type="file";input.accept="image/*";input.onchange=()=>{const f=input.files[0];if(!f)return;const reader=new FileReader();const currentOwner=owner;reader.onload=()=>{if(currentOwner!==account())return;const im=new Image();im.onload=()=>{if(currentOwner!==account())return;const scale=Math.min(1,900/Math.max(im.width,im.height));const c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*scale));c.height=Math.max(1,Math.round(im.height*scale));c.getContext("2d").drawImage(im,0,0,c.width,c.height);const v=c.toDataURL("image/jpeg",.8);if(target==="avatar"){data.avatar=v;profile();home()}else{const n=data.dreams[Number(target.slice(1))];if(n)n.photo=v;dreams()}};im.src=reader.result};reader.readAsDataURL(f)};input.click()}
document.addEventListener("input",e=>{const t=e.target;checkOwner();if(!t.isConnected)return;if(t.id==="v15Name"){setContactDraft(t.value);return}if(t.id==="v15InitialPoints"||t.id==="v15NewPoints"){t.removeAttribute?.("aria-invalid");$("v15PointsDialog")?.querySelectorAll("[data-v15^='pointspreset:']").forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.v15==="pointspreset:"+t.value)));return}if(noteKeys.has(t.dataset.v15Field)){const id=t.dataset.v15Field;data.fields[id]=t.value;const saved=saveNote(id,t.value);if(goalKeys.includes(id)){fitGoalNote(t);updateGoalStatus(saved)}else if(!saved&&!noteSaveWarned&&typeof toast==="function"){noteSaveWarned=true;toast("No se pudo guardar la nota en este dispositivo. Tu texto sigue en esta sesión.")}if(saved)noteSaveWarned=false}if(t.dataset.v15Dream!==undefined&&data.dreams[Number(t.dataset.v15Dream)]){data.dreams[Number(t.dataset.v15Dream)].text=t.value;queueDreamSave()}});
document.addEventListener("click",async e=>{const b=e.target.closest("[data-v15]");if(!b)return;checkOwner();if(!b.isConnected)return;const [a,v]=b.dataset.v15.split(":");if(a==="home"){guidedTask=null;go("hoy")}else if(a==="journey"){syncJourneyProgress(true);guidedTask=null;returnTo="journey";go("recorrido")}else if(a==="day"){const n=Number(v);if(!dayOpen(n))return;syncJourneyProgress(true);day=n;guidedTask=null;returnTo="day";go("recorrido");detail()}else if(a==="detail"){guidedTask=null;returnTo="day";detail()}else if(a==="sponsor"){guidedTask=null;returnTo="day";sponsor()}else if(a==="video"){returnTo="day";video(Number(v))}else if(a==="step"){video(Number(v))}else if(a==="lessonplay"){openLesson(v,true)}else if(a==="lessonaction"){tool(v);window.scrollTo?.({top:0,behavior:"auto"})}else if(a==="practicecontent"){pendingContentDay=guidedTask?day:-1;go("misrutinas")}else if(a==="assist"){assistance(v==="sales"?"sales":"journey")}else if(a==="copytext"){copyMessage(v,b)}else if(a==="sharetext"){const msg=$(v)?.value.trim();if(msg)window.open("https://wa.me/?text="+encodeURIComponent(msg),"_blank","noopener,noreferrer")}else if(a==="profile"){go("perfil")}else if(a==="editprofile"){window.RoutineOnboarding?.open({mode:"edit"}) }else if(a==="journeydemo"){
 if(!isJourneyDemoHost())return;
 const key=journeyDemoKey();if(!key){toast("Primero completá tu perfil para iniciar la prueba.");return}
 if(!await window.NuDialogs.confirm("¿Empezar Tu inicio desde cero en este dispositivo? Tu avance guardado se conservará.",{actionLabel:"Empezar"}))return;
 if(key!==journeyDemoKey())return;
 try{localStorage.setItem(key,"0")}catch{toast("No se pudo iniciar la prueba en este dispositivo.");return}
 completed=0;data.published=loadPublished();guidedTask=null;pendingContentDay=-1;day=0;home();profile();toast("Tu inicio está listo para mostrar desde cero.");
 }else if(a==="journeydemoexit"){
 if(!isJourneyDemoHost()||!isJourneyDemo())return;
 const key=journeyDemoKey();
 if(!await window.NuDialogs.confirm("¿Salir de la prueba y recuperar tu avance guardado?",{actionLabel:"Salir"}))return;
 if(key!==journeyDemoKey())return;
 try{localStorage.removeItem(key)}catch{toast("No se pudo salir de la prueba.");return}
 completed=loadProgress();data.published=loadPublished();guidedTask=null;home();profile();syncJourneyProgress();toast("Volviste a tu avance guardado.");
 }else if(a==="dreams"){dreamSection="overview";travelPlaying="";go("suenos");dreams();window.scrollTo?.({top:0,behavior:"auto"})}else if(a==="dreamboard"){dreamSection="board";dreamChoosing=false;dreams();window.scrollTo?.({top:0,behavior:"auto"})}else if(a==="travel"){travelPlaying="";if(v==="europequal")qualification("europe");else travel();window.scrollTo?.({top:0,behavior:"auto"})}else if(a==="travelplay"){travelWatch(v)}else if(a==="travelback"){travelBack()}else if(a==="qualification"){qualification()}else if(a==="pointspanel"){openPointsPanel()}else if(a==="pointsclose"){$("v15PointsDialog")?.close()}else if(a==="pointspreset"){const t=$("v15NewPoints");if(t){t.value=v;t.removeAttribute("aria-invalid");$("v15PointsDialog")?.querySelectorAll("[data-v15^='pointspreset:']").forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.v15==="pointspreset:"+v)))}}else if(["pointsundo","pointsreset"].includes(a)){pointsAction(a)}else if(a==="legacy"){openGuideView()}else if(a==="iris"){go("bot")}else if(a==="favorites"){go("favoritos")}else if(a==="photo"){photo(v)}else if(a==="dreamtemplates"){dreamChoosing=true;dreams();window.scrollTo?.({top:0,behavior:"auto"})}else if(a==="dreamtemplatesclose"){dreamChoosing=false;dreams()}else if(a==="dreamtemplate"){selectDreamTemplate(v)}else if(a==="dreamslot"){
 if(!dreamReady)return;
 if(/^p(?:[0-9]|1[01])$/.test(v))chooseDreamPhotos(null,v);
}else if(a==="dreamedit"){openDreamEditor(Number(v))}else if(a==="dreamphotos"){chooseDreamPhotos()}else if(a==="dreamwall"){
 const generation=dreamGeneration;
 if(dreamReady)window.NuDreamBoard?.open(window.NuDreamBoard.wallpaperItems(data.dreams,dreamTemplate),{template:dreamTemplate,onSave:wallCanSave?wall=>saveDreamWall(wall,generation):null})
}else if(a==="adddream"){if(!dreamReady)return;data.dreams.push({text:"",photo:""});queueDreamSave(true);dreams()}else if(a==="deletedream"){const target=data.dreams[Number(v)],generation=dreamGeneration;if(target&&await window.NuDialogs.confirm("¿Eliminar este sueño?")&&generation===dreamGeneration&&data.dreams.includes(target)){data.dreams.splice(data.dreams.indexOf(target),1);queueDreamSave(true);dreams()}}else if(a==="addcontact"){addContact()}else if(a==="remove"){removeContact(Number(v))}else if(a==="tip"){tip++;tool("contacts")}else if(a==="next"||a==="prev"){step=Math.max(0,Math.min(2,step+(a==="next"?1:-1)));tool("goal")}else if(a==="wa"){const text=data.fields[v]||"";if(text.trim())window.open("https://wa.me/?text="+encodeURIComponent(text),"_blank","noopener,noreferrer")}else if(names[a]){if(b.closest("#nuEditorialHome")){guidedTask=null;returnTo="home";openLesson(a)}else if(b.closest("#nuProfile")){guidedTask=null;returnTo="profile";openLesson(a)}else tool(a)}});
// Motion for drill-down screens within a tab. Never replay on input edits,
// progress confirmation, photo upload, or dialog actions.
let nativeBefore=null;
const nativeRoot=()=>document.querySelector("#view-recorrido.active #nuJourney, #view-suenos.active #nuDreams");
const nativeTab=()=>document.querySelector(".bottom-nav .nav-btn.active")?.dataset.view||"";
const nativeDrilldown=new Set(["day","detail","sponsor","video","step","goal","contacts","story","invite","presentation","follow","sales","team","strategy","travel","travelplay","travelback","qualification","dreams","journey","assist","practice","finish","lessonplay","lessonaction","next","prev"]);
document.addEventListener("click",e=>{
 const b=e.target.closest?.("[data-v15]"),a=b?.dataset.v15?.split(":")[0],root=nativeRoot();
 nativeBefore=b&&nativeDrilldown.has(a)&&root?{b,a,root,first:root.firstElementChild,tab:nativeTab()}:null;
},true);
document.addEventListener("click",e=>{
 const prev=nativeBefore;nativeBefore=null;
 if(!prev||prev.b!==e.target.closest?.("[data-v15]")||window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)return;
 const root=nativeRoot();
 if(!root||root!==prev.root||root.firstElementChild===prev.first||nativeTab()!==prev.tab)return;
 const backwards=["detail","dreams","journey","prev","travelback"].includes(prev.a);
 // Animate new content only, not the persistent background or bottom navigation.
 if(!["next","prev"].includes(prev.a))window.scrollTo?.({top:0,left:0,behavior:"auto"});
 Array.from(root.children).filter(el=>el.tagName!=="DIALOG"&&!el.classList.contains("v15-stack-relief")).slice(0,5).forEach((el,i)=>{
   if(!el.animate)return;
   el.animate([{opacity:0,transform:"translate3d("+ (backwards?-16:20)+"px,8px,0)"},{opacity:1,transform:"translate3d(0,0,0)"}],{duration:330,delay:Math.min(i*35,105),easing:"cubic-bezier(.16,1,.3,1)",fill:"backwards"});
 });
});
window.addEventListener("nu-main-view-change",e=>{checkOwner();const v=e.detail.view;if(v!=="suenos")window.NuTripPlayer?.destroy();if(v==="hoy"){if(!document.body?.classList.contains("nu-routines-tab"))guidedTask=null;home();if(!document.body?.classList.contains("nu-routines-tab"))pendingContentDay=-1}if(v==="recorrido"){if(pendingContentDay>=0&&dayOpen(pendingContentDay)){day=pendingContentDay;pendingContentDay=-1;returnTo="day";guidedTask=null;detail()}else journey()}if(v==="suenos"){pendingContentDay=-1;dreamSection="overview";travelPlaying="";dreams()}if(v==="perfil"){pendingContentDay=-1;profile()}});
window.addEventListener("resize",fitGoalNotes);
if(document.fonts?.ready)document.fonts.ready.then(fitGoalNotes).catch(()=>{});
window.addEventListener("routine-profile-updated",()=>{home();profile();syncJourneyProgress()});
window.addEventListener("routine-profile-synced",()=>{home();profile();syncJourneyProgress()});
window.addEventListener("online",()=>syncJourneyProgress());
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")syncJourneyProgress()});
document.addEventListener("input",e=>{
 if(e.target?.dataset?.v15Field==="sponsorMessage")updateSponsorMessage();
});

/* Create a shareable image of the goal only, on the device. */
function goalImageLines(ctx, value, width){
 const lines=[];
 for(const paragraph of value.replace(/\r\n?/g,"\n").split("\n")){
  if(!paragraph){lines.push("");continue}
  let line="";
  for(const word of paragraph.split(/\s+/)){
   const candidate=line?line+" "+word:word;
   if(ctx.measureText(candidate).width<=width){line=candidate;continue}
   if(line){lines.push(line);line=""}
   for(const ch of Array.from(word)){
    if(line && ctx.measureText(line+ch).width>width){lines.push(line);line=""}
    line+=ch;
   }
  }
  if(line)lines.push(line);
 }
 return lines;
}
function makeGoalImage(value){
 const canvas=document.createElement("canvas"), ctx=canvas.getContext("2d");
 if(!ctx)throw Error("No se pudo crear la imagen.");
 ctx.font="36px Arial, sans-serif";
 const lines=goalImageLines(ctx,value,760);
 if(lines.length>150)throw Error("La meta es demasiado extensa para una sola imagen. Podés compartir el texto desde tu teléfono.");
 const height=Math.max(650,300+lines.length*52+85);
 canvas.width=1000;canvas.height=height;
 const round=(x,y,w,h,r)=>{ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()};
 const bg=ctx.createLinearGradient(0,0,1000,height);bg.addColorStop(0,"#dce6f4");bg.addColorStop(1,"#f5dfc5");ctx.fillStyle=bg;ctx.fillRect(0,0,1000,height);
 round(38,38,924,height-76,54);ctx.fillStyle="#f3cec6";ctx.fill();
 ctx.fillStyle="#344f73";ctx.font="bold 25px Arial, sans-serif";ctx.fillText("NU APP  ·  MIS METAS",90,108);
 ctx.fillStyle="#24354a";ctx.font="48px Arial, sans-serif";ctx.fillText("¿Qué querés lograr?",90,184);
 ctx.font="26px Arial, sans-serif";ctx.fillStyle="#515968";ctx.fillText("Mi meta para los próximos 30 días",90,231);
 round(90,260,820,height-350,24);ctx.fillStyle="#fffaf7";ctx.fill();
 ctx.font="36px Arial, sans-serif";ctx.fillStyle="#24354a";
 lines.forEach((line,i)=>ctx.fillText(line,120,310+i*52));
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error("No se pudo crear la imagen.")),"image/png"));
}
async function previewGoalImage(button){
 const card=button.closest(".v15-goal-note"), field=card?.querySelector("textarea"), status=card?.querySelector(".v15-goal-image-status");
 const value=field?.value.trim();
 if(!value){if(status)status.textContent="Escribí tu meta antes de crear la imagen.";field?.focus();return}
 if(button.disabled)return;
 button.disabled=true;if(status)status.textContent="Preparando imagen…";
 let url;
 try{
  const blob=await makeGoalImage(value);
  if(!button.isConnected)return;
  url=URL.createObjectURL(blob);
  const dialog=document.createElement("dialog");
  dialog.className="v15-goal-image-dialog";
  dialog.setAttribute("aria-label","Vista previa de tu meta");
  dialog.innerHTML='<div class="v15-goal-image-head"><strong>Tu meta para compartir</strong><button type="button" data-close aria-label="Cerrar">×</button></div><img alt="Imagen de tu meta"><div class="v15-goal-image-actions"><button type="button" data-share>Compartir</button><a data-save download="mi-meta-nu-app.png">Guardar imagen</a></div><p role="status"></p>';
  dialog.querySelector("img").src=url;dialog.querySelector("[data-save]").href=url;
  const message=dialog.querySelector("[role=status]"), share=dialog.querySelector("[data-share]");
  const file=new File([blob],"mi-meta-nu-app.png",{type:"image/png"});
  const supported=!!navigator.share && !!navigator.canShare && navigator.canShare({files:[file]});
  if(!supported){share.hidden=true;message.textContent="Guardá la imagen para enviarla desde WhatsApp."}
  share.addEventListener("click",async()=>{
   try{await navigator.share({files:[file],title:"Mi meta"});}
   catch(error){if(error.name!=="AbortError")message.textContent="No se pudo compartir. Podés guardar la imagen."}
  });
  dialog.querySelector("[data-close]").addEventListener("click",()=>dialog.close());
  dialog.addEventListener("close",()=>{URL.revokeObjectURL(url);dialog.remove();button.focus({preventScroll:true})},{once:true});
  document.body.append(dialog);dialog.showModal();
  if(status)status.textContent="";
 }catch(error){if(url)URL.revokeObjectURL(url);if(status)status.textContent=error.message||"No se pudo crear la imagen."}
 finally{button.disabled=false}
}
document.addEventListener("click",e=>{const button=e.target.closest("[data-goal-image]");if(button)previewGoalImage(button)});

home();journey();dreams();profile();syncJourneyProgress();
})();

