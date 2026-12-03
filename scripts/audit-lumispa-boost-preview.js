#!/usr/bin/env node
"use strict";
// Consulta Preview por HTTP. HEAD y Range evitan descargar todos los videos.
const kit = require("../kit-lumispa-boost");
async function main(base = `http://127.0.0.1:${process.env.PORT || 5000}`) {
  const status = await fetch(new URL("/api/lumispa-boost-status", base)).then(response => response.json());
  if (!status.ready) throw Error("Estrategia todavía no verificada en Preview");
  for (const item of kit.manifest.files) {
    const url = new URL(`/api/lumispa-boost-assets/${item.day}/${item.index}`, base);
    const response = await fetch(url, { method: "HEAD" });
    if (!response.ok || Number(response.headers.get("content-length")) !== item.bytes ||
        response.headers.get("content-type")?.split(";")[0] !== item.contentType) {
      throw Error(`Material incorrecto: día ${item.day}, número ${item.index} (${response.status})`);
    }
    if (item.contentType === "video/mp4") {
      const segment = await fetch(url, { headers: { Range: "bytes=0-15" } });
      if (segment.status !== 206 || Number(segment.headers.get("content-length")) !== 16) {
        throw Error(`Video sin reproducción por fragmentos: día ${item.day}, número ${item.index}`);
      }
      await segment.body?.cancel();
    }
    console.log(`Verificado día ${item.day}, material ${item.index}`);
  }
  console.log("Listo: 21 materiales disponibles en Preview y videos reproducibles. No se publicó la app.");
}
if (require.main === module) main(process.argv[2]).catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { main };
