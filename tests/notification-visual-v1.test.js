"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {notificationVisual}=require("../notification-visual-v1");
test("routine, FOCO, call and fallback use distinct local PNG images",()=>{
for(const [data,kind] of [[{tag:"routine_daily_user"},"routine"],[{url:"/?routine=collagen-30"},"routine"],[{focoKind:"live"},"call"],[{kind:"call"},"call"],[{tag:"meeting_1"},"call"],[{},"update"],[{kind:"unknown"},"update"]]){
 const result=notificationVisual(data);assert.equal(result.image,"/assets/notifications/"+kind+"-v1.png");
 for(const value of Object.values(result)){const file=path.join(__dirname,"..",value.split("?")[0].slice(1));const bytes=fs.readFileSync(file);assert.equal(bytes.subarray(0,8).toString("hex"),"89504e470d0a1a0a");}
}
});
