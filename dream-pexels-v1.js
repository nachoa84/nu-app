"use strict";

const PHOTO_ID = /^[1-9][0-9]{0,14}$/;

function photoMetadata(photo) {
  if (!photo || !PHOTO_ID.test(String(photo.id))) return null;
  try {
    const page = new URL(photo.url);
    const thumbnail = new URL(photo.src.medium);
    const image = new URL(photo.src.large2x || photo.src.large);
    if (page.protocol !== "https:" || !["www.pexels.com","pexels.com"].includes(page.hostname) ||
        [thumbnail,image].some(u => u.protocol !== "https:" || u.hostname !== "images.pexels.com" || u.username || u.password || u.port)) return null;
    return {id:String(photo.id), creator:String(photo.photographer || "Fotógrafo de Pexels").slice(0,160),
      landing:page.href, thumbnail:thumbnail.href, image:image.href,
      title:String(photo.alt || "").slice(0,160)};
  } catch { return null; }
}

function createPexelsRoutes(express, limiter, options = {}) {
  const router = express.Router();
  const key = options.key ?? process.env.PEXELS_API_KEY;
  const fetcher = options.fetcher || fetch;
  const cache = new Map();
  function remember(key,value) {
    if (cache.size >= 500) cache.delete(cache.keys().next().value);
    cache.set(key,{value,expires:Date.now()+86400000});
  }
  function cached(key) {
    const item=cache.get(key);
    if (!item || item.expires < Date.now()) {cache.delete(key);return null}
    return item.value;
  }
  async function api(path) {
    const response=await fetcher("https://api.pexels.com/v1/"+path,{
      headers:{Authorization:key,Accept:"application/json"},redirect:"error",signal:AbortSignal.timeout(12000)
    });
    if (!response.ok) {const error=new Error("Pexels unavailable");error.status=response.status;throw error}
    return response.json();
  }
  router.use(limiter);
  router.use((req,res,next)=>{
    res.set("Cache-Control","no-store");
    if (!key) return res.status(503).json({error:"La búsqueda de Pexels todavía no está configurada."});
    next();
  });
  router.get("/search",async(req,res)=>{
    const q=String(req.query.q || "").trim().replace(/\s+/g," ");
    const page=Number(req.query.page || 1);
    if (q.length<2 || q.length>80 || !Number.isInteger(page) || page<1 || page>10)
      return res.status(400).json({error:"Escribí una búsqueda de 2 a 80 caracteres."});
    const cacheKey=JSON.stringify([q.toLowerCase(),page]);
    const hit=cached(cacheKey);
    if (hit) return res.json(hit);
    try {
      const result=await api("search?"+new URLSearchParams({query:q,locale:"es-ES",page:String(page),per_page:"12"}));
      const photos=(result.photos || []).map(photoMetadata).filter(Boolean);
      photos.forEach(p=>remember("id:"+p.id,p));
      const value={results:photos.map(({image,...p})=>p),hasNext:Boolean(result.next_page)&&page<10};
      remember(cacheKey,value);
      res.json(value);
    } catch(error) {
      res.status(error.status===429?429:502).json({error:"No pudimos buscar fotos. Intentá nuevamente más tarde."});
    }
  });
  router.get("/:id/image",async(req,res)=>{
    const id=req.params.id;
    if (!PHOTO_ID.test(id)) return res.status(400).json({error:"Foto inválida."});
    try {
      let photo=cached("id:"+id);
      if (!photo) {photo=photoMetadata(await api("photos/"+id));if(photo)remember("id:"+id,photo)}
      if (!photo) return res.status(404).json({error:"Foto no disponible."});
      const response=await fetcher(photo.image,{redirect:"error",signal:AbortSignal.timeout(15000)});
      const type=(response.headers.get("content-type")||"").split(";")[0].toLowerCase();
      const max=8*1024*1024;
      if (!response.ok || !["image/jpeg","image/png","image/webp"].includes(type) ||
          Number(response.headers.get("content-length")||0)>max || !response.body)
        throw new Error("Invalid image");
      const chunks=[];let size=0;
      for await (const chunk of response.body) {
        size+=chunk.length;
        if(size>max) throw new Error("Image too large");
        chunks.push(Buffer.from(chunk));
      }
      if(!size) throw new Error("Empty image");
      res.set({"Content-Type":type,"X-Content-Type-Options":"nosniff"}).send(Buffer.concat(chunks));
    } catch(error) {
      res.status(error.status===429?429:502).json({error:"No se pudo agregar esta foto. Probá con otra."});
    }
  });
  return router;
}
module.exports={createPexelsRoutes,photoMetadata};
