"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {notificationVisual}=require("../notification-visual-v1");
test("only training and call notifications include artwork; every category keeps icon and badge",()=>{
for(const [data,expected] of [[{"tag":"routine_daily_user"},false],[{"url":"/?routine=collagen-30"},false],[{"focoKind":"live"},true],[{"kind":"call"},true],[{"tag":"meeting_1"},true],[{},false],[{"kind":"unknown"},false],[{"kind":"update","focoKind":"live"},false],[{"kind":"routine","tag":"call_1"},false],[{"kind":"call","tag":"routine_daily_user"},true]]){
 const result=notificationVisual(data);
 assert.ok(result.icon);assert.ok(result.badge);
 assert.equal(Object.hasOwn(result,"image"),expected);
 if(expected) assert.equal(result.image,"/assets/notifications/call-v1.png");
 for(const value of Object.values(result)){const file=path.join(__dirname,"..",value.split("?")[0].slice(1));const bytes=fs.readFileSync(file);assert.equal(bytes.subarray(0,8).toString("hex"),"89504e470d0a1a0a");}
}
});

const {notificationDestination,readNotificationHash,safeCallUrl}=require("../notification-visual-v1");
test("notification destinations and safe call links",()=>{
 const parse=data=>readNotificationHash(notificationDestination(data).slice(1));
 assert.equal(notificationDestination({tag:"routine_daily_u",url:"/?routine=collagen-30"}),"/#nu-notice=content");
 assert.equal(notificationDestination({url:"/?routineNotifications=1"}),"/#nu-notice=content");
 assert.equal(notificationDestination({url:"/notification-preview-v1.html"}),"/notification-preview-v1.html");
 assert.equal(parse({focoKind:"live",url:"/?focoEvent=live"}).foco,true);
 assert.equal(parse({kind:"call",callUrl:"https://meet.google.com/abc-defg-hij"}).joinUrl,"https://meet.google.com/abc-defg-hij");
 assert.equal(parse({kind:"call",callUrl:"https://zoom.us.evil.test"}).joinUrl,"");
 assert.equal(safeCallUrl("javascript:alert(1)"),"");
 assert.equal(safeCallUrl("https://zoom.us@evil.test"),"");
 assert.equal(parse({kind:"update",body:"Cambios"}).body,"Cambios");
 assert.equal(readNotificationHash("#nu-notice=bad"),null);
});
