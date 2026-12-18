(() => {
"use strict";
const api=window.NuNotification;
if(!api)return;
let observer=null,queued=false;
function blocked(){
  return document.documentElement.classList.contains("nu-onboarding-pending")||
    document.body.classList.contains("onboarding-open")||
    Boolean(document.getElementById("onboardingOverlay")||document.getElementById("installationGate")||document.getElementById("appSplash")||document.getElementById("app")?.inert);
}
function consume(){
  const url=new URL(location.href);
  if(url.hash.startsWith("#nu-notice="))url.hash="";
  url.searchParams.delete("focoEvent");
  history.replaceState(history.state,"",url.pathname+url.search+url.hash);
}
function showNotice(n){
  if(n.foco&&window.FocoLive){window.FocoLive.show();return;}
  document.getElementById("nuNotificationDialog")?.close();
  const dialog=document.createElement("dialog");
  dialog.id="nuNotificationDialog";dialog.className="nu-notice-dialog";
  dialog.setAttribute("aria-labelledby","nuNoticeTitle");
  const isCall=n.kind==="call";
  dialog.innerHTML='<div class="nu-notice-head"><img alt="" src="/icons/nuapp-icon-192.png?v=logo-v1"><span></span><button type="button" class="nu-notice-close" aria-label="Cerrar">×</button></div><div class="nu-notice-art" hidden><img alt="" src="/assets/notifications/call-v1.png"></div><h2 id="nuNoticeTitle"></h2><p class="nu-notice-copy"></p><p class="nu-notice-status" role="status" hidden></p><a class="nu-notice-action nu-notice-join" target="_blank" rel="noopener noreferrer" hidden>Unirme a la llamada</a><button class="nu-notice-action nu-notice-done" type="button">Entendido</button>';
  dialog.querySelector(".nu-notice-head span").textContent=isCall?"CAPACITACIÓN":"QUÉ HAY DE NUEVO";
  dialog.querySelector("h2").textContent=n.title||(isCall?"Estamos por empezar.":"Novedades de Nu App.");
  dialog.querySelector(".nu-notice-copy").textContent=n.body||(isCall?"Es momento de conectarnos.":"Descubrí las mejoras de Nu App.");
  const join=dialog.querySelector(".nu-notice-join"),done=dialog.querySelector(".nu-notice-done"),status=dialog.querySelector(".nu-notice-status");
  if(isCall){
    dialog.querySelector(".nu-notice-art").hidden=false;
    if(n.joinUrl){join.href=n.joinUrl;join.hidden=false;done.hidden=true;}
    else{status.hidden=false;status.textContent="El enlace de esta llamada todavía no está disponible.";}
  }
  dialog.querySelector(".nu-notice-close").onclick=()=>dialog.close();
  done.onclick=()=>dialog.close();
  join.addEventListener("click",()=>dialog.close());
  dialog.addEventListener("close",()=>dialog.remove(),{once:true});
  dialog.addEventListener("click",e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  document.body.append(dialog);dialog.showModal();
}
function run(){
  const url=new URL(location.href);
  const n=api.readNotificationHash(url.hash)||(url.searchParams.get("focoEvent")==="live"?{kind:"call",foco:true}:null);
  if(!n){observer?.disconnect();observer=null;return;}
  // A legacy FOCO modal may already be open; do not wait on its own inert state.
  if(n.foco&&!document.getElementById("focoLiveModal")?.hidden&&document.getElementById("focoLiveModal")){consume();return;}
  if(blocked()){
    if(!observer){observer=new MutationObserver(schedule);observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class","inert","hidden"]});observer.observe(document.documentElement,{attributes:true,attributeFilter:["class"]});}
    return;
  }
  observer?.disconnect();observer=null;
  if(n.kind==="routine"){
    const tab=document.querySelector('.nav-btn[data-view="misrutinas"]');
    if(!tab)return;
    tab.click();
  }else if(n.kind==="journey"){
    const link=document.querySelector('#nuEditorialHome [data-v15="journey"]');
    if(!link)return;
    link.click();
  }else showNotice(n);
  consume();
}
function schedule(){if(queued)return;queued=true;queueMicrotask(()=>{queued=false;run();});}
window.addEventListener("hashchange",schedule);
window.addEventListener("pageshow",schedule);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",schedule,{once:true});
else schedule();
})();
