"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const {createPexelsRoutes,photoMetadata}=require("../dream-pexels-v1");
const photo={id:42,photographer:"Ana",url:"https://www.pexels.com/photo/example-42/",
  src:{medium:"https://images.pexels.com/photos/42/a.jpg",large2x:"https://images.pexels.com/photos/42/b.jpg"}};
function harness(options) {
  const routes={};const router={use(){},get(path,handler){routes[path]=handler}};
  createPexelsRoutes({Router:()=>router},()=>{},options);
  return routes;
}
async function call(handler,req) {
  const res={statusCode:200,headers:{},status(n){this.statusCode=n;return this},
    set(k,v){if(typeof k==="object")Object.assign(this.headers,k);else this.headers[k]=v;return this},
    json(v){this.body=v;return this},send(v){this.body=v;return this}};
  await handler(req,res);return res;
}
test("rejects non-Pexels image hosts and invalid IDs",()=>{
  assert.equal(photoMetadata({...photo,src:{...photo.src,medium:"https://example.org/a.jpg"}}),null);
  assert.equal(photoMetadata({...photo,id:"../secret"}),null);
  assert.equal(photoMetadata(photo).creator,"Ana");
});
test("search caches results and imports only validated images",async()=>{
  const calls=[];
  const routes=harness({key:"test-key",fetcher:async(url,opts)=>{
    calls.push([url,opts]);
    if(url.startsWith("https://api.pexels.com/"))return Response.json({photos:[photo],next_page:null});
    return new Response(Buffer.from([1,2,3]),{headers:{"content-type":"image/jpeg"}});
  }});
  const req={query:{q:"París",page:"1"}};
  const first=await call(routes["/search"],req);
  assert.equal(first.body.results[0].image,undefined);
  await call(routes["/search"],req);
  assert.equal(calls.length,1);
  assert.equal(calls[0][1].headers.Authorization,"test-key");
  const image=await call(routes["/:id/image"],{params:{id:"42"}});
  assert.equal(image.headers["Content-Type"],"image/jpeg");
  assert.equal(calls.length,2);
  assert.equal((await call(routes["/:id/image"],{params:{id:"../x"}})).statusCode,400);
});
test("rejects invalid queries and reports upstream rate limits",async()=>{
  const routes=harness({key:"test",fetcher:async()=>new Response("",{status:429})});
  assert.equal((await call(routes["/search"],{query:{q:"x"}})).statusCode,400);
  assert.equal((await call(routes["/search"],{query:{q:"casa"}})).statusCode,429);
});
