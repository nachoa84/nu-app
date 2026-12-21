"use strict";
// Shared visual presentation and safe notification navigation.
function notificationKind(data={}) {
  const tag=String(data.tag||""),url=String(data.url||"");
  if(["routine","call","update","journey"].includes(data.kind))return data.kind;
  if(data.focoKind||data.focoEvent||/^(foco_|call_|meeting_|training_)/.test(tag)||/[?&]focoEvent=/.test(url))return "call";
  if(/^(routine_daily_|rutina)/.test(tag)||/[?&](routine|routineNotifications)=/.test(url)||url==="/#nu-notice=content")return "routine";
  return "update";
}

function notificationVisual(data={}) {
  const visual={icon:"/icons/nuapp-icon-192.png?v=logo-v1",badge:"/assets/notifications/badge-v1.png?v=logo-v1"};
  if(notificationKind(data)==="call")visual.image="/assets/notifications/call-v1.png";
  return visual;
}

function safeCallUrl(value){
  const url=String(value||"").trim();
  if(url.length>1500||/[\s\\\u0000-\u001f\u007f]/.test(url))return "";
  const match=/^https:\/\/([a-z0-9.-]+)(?:[/?#]|$)/i.exec(url);
  if(!match)return "";
  const host=match[1].toLowerCase();
  if(!(host==="zoom.us"||host.endsWith(".zoom.us")||host==="zoom.com"||host.endsWith(".zoom.com")||["meet.google.com","teams.microsoft.com","teams.live.com","youtube.com","www.youtube.com","youtu.be","www.skool.com","skool.com"].includes(host)))return "";
  return url;
}

function notificationDestination(data={}){
  const raw=String(data.url||"");
  // La ruta contiene sólo identificador, día y recibo de apertura.
  if (/^\/#nu-content=%7B/i.test(raw) && raw.length<1000) return raw;
  const kind=notificationKind(data);
  if(kind==="routine")return "/#nu-notice=content";
  if(kind==="journey")return "/#nu-notice=journey";
  if(kind==="update"&&data.kind!=="update"&&raw&&raw!=="/"&&/^\/(?!\/|\\)/.test(raw)&&!raw.includes("\\")&&!/[\r\n]/.test(raw))return raw;
  const foco=kind==="call"&&(data.focoKind==="live"||/[?&]focoEvent=live(?:&|$)/.test(raw)||/^foco_(live|test)_/.test(String(data.tag||"")));
  const isFoco=kind==="call"&&(foco||Boolean(data.focoKind)||/^foco_/.test(String(data.tag||"")));
  const joinUrl=kind==="call"?(safeCallUrl(data.callUrl)||safeCallUrl(raw)||(isFoco?"https://www.youtube.com/@TuvidaenFoco":"")):"";
  const notice={kind,title:String(data.title||"").slice(0,120),body:String(data.body||"").slice(0,600)};
  if(kind==="call"){notice.joinUrl=joinUrl;notice.foco=foco;}
  return "/#nu-notice="+encodeURIComponent(JSON.stringify(notice));
}

function readNotificationHash(hash){
  if(hash==="#nu-notice=content")return {kind:"routine"};
  if(hash==="#nu-notice=journey")return {kind:"journey"};
  if(typeof hash!=="string"||!hash.startsWith("#nu-notice=")||hash.length>18000)return null;
  try{
    const n=JSON.parse(decodeURIComponent(hash.slice(11)));
    if(!n||!["call","update"].includes(n.kind))return null;
    return {kind:n.kind,title:String(n.title||"").slice(0,120),body:String(n.body||"").slice(0,600),joinUrl:n.kind==="call"?safeCallUrl(n.joinUrl):"",foco:n.kind==="call"&&n.foco===true&&safeCallUrl(n.joinUrl)==="https://www.youtube.com/@TuvidaenFoco"};
  }catch{return null}
}
const api={notificationKind,notificationVisual,safeCallUrl,notificationDestination,readNotificationHash};
if(typeof module==="object"&&module.exports)module.exports=api;
else{globalThis.nuNotificationVisual=notificationVisual;globalThis.NuNotification=api;}

