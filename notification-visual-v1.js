"use strict";
// Shared presentation: push worker and isolated local preview.
function notificationVisual(data={}) {
  const tag=String(data.tag||"");
  const url=String(data.url||"");
  const kind = ["routine","call","update"].includes(data.kind) ? data.kind :
    data.focoKind || data.focoEvent || /^(foco_|call_|meeting_|training_)/.test(tag) ? "call" :
    /^routine_daily_|^rutina/.test(tag) || /[?&](routine|routineNotifications)=/.test(url) ? "routine" : "update";
  const visual = {icon:"/icons/nuapp-icon-192.png?v=61b-progress-canonical",badge:"/assets/notifications/badge-v1.png"};
  // Training artwork is provisional; routine and news stay compact.
  if (kind === "call") visual.image = "/assets/notifications/call-v1.png";
  return visual;
}
if (typeof module === "object" && module.exports) module.exports = { notificationVisual };
else globalThis.nuNotificationVisual = notificationVisual;
