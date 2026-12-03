#!/usr/bin/env node
"use strict";
// Ejecutar en el workspace de Replit: verifica los archivos y sube copias
// ordenadas al almacenamiento de Preview. No publica ni sobrescribe objetos.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const kit = require("../kit-lumispa-boost");
const root = path.resolve(__dirname, "..", "assets", "lumi-boost");

async function localMetadata(item) {
  const filename = path.join(root, `day-${String(item.day).padStart(2, "0")}`, item.name);
  let size = 0;
  const sha256 = crypto.createHash("sha256"), md5 = crypto.createHash("md5");
  for await (const chunk of fs.createReadStream(filename)) {
    size += chunk.length; sha256.update(chunk); md5.update(chunk);
  }
  if (size !== item.bytes || sha256.digest("hex") !== item.sha256 || md5.digest("base64") !== item.md5) {
    throw Error("El archivo local no coincide: " + filename);
  }
  return filename;
}

async function metadata(bucket, name) {
  try { return (await bucket.file(name).getMetadata())[0]; }
  catch (error) { if (Number(error?.code) === 404 || Number(error?.status) === 404) return null; throw error; }
}
function matches(meta, item) {
  return meta && Number(meta.size) === item.bytes && meta.md5Hash === item.md5 && meta.contentType === item.contentType;
}

async function run(bucket, copy = false, log = console.log) {
  const plans = [];
  for (const item of kit.manifest.files) {
    const source = await localMetadata(item);
    const destination = kit.remotePath(item);
    const existing = await metadata(bucket, destination);
    if (existing && !matches(existing, item)) throw Error("Destino distinto; no se sobrescribe: " + destination);
    plans.push({ item, source, destination, exists: Boolean(existing) });
  }
  log(`Verificados ${plans.length} materiales en cinco días; ${plans.filter(p => p.exists).length} ya coinciden en almacenamiento.`);
  if (!copy) return plans;

  for (const plan of plans) {
    if (!plan.exists) {
      await localMetadata(plan.item); // Verifica otra vez antes de subir.
      try {
        await bucket.upload(plan.source, {
          destination: plan.destination,
          resumable: false,
          preconditionOpts: { ifGenerationMatch: 0 },
          metadata: { contentType: plan.item.contentType }
        });
      } catch (error) { if (Number(error?.code) !== 412) throw error; }
    }
    if (!matches(await metadata(bucket, plan.destination), plan.item)) {
      throw Error("Copia no verificada; la estrategia no se activará: " + plan.destination);
    }
    log("Verificado: " + plan.destination);
  }

  const marker = bucket.file(kit.readyPath);
  if (!await metadata(bucket, kit.readyPath)) {
    const content = Buffer.from(JSON.stringify({ days: 5, materials: plans.length, manifestHash: path.basename(kit.readyPath) }));
    try {
      await marker.save(content, {
        resumable: false,
        preconditionOpts: { ifGenerationMatch: 0 },
        metadata: { contentType: "application/json" }
      });
    } catch (error) { if (Number(error?.code) !== 412) throw error; }
  }
  if (!(Number((await metadata(bucket, kit.readyPath))?.size) > 0)) throw Error("Falta el marcador final de verificación");
  log("LumiSpa + Boost lista en Preview. No se publicó la app.");
  return plans;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length !== 1 || !["--dry-run", "--copy"].includes(args[0])) throw Error("Usá --dry-run o --copy");
  if (process.env.REPLIT_DEPLOYMENT === "1" || process.env.NODE_ENV === "production") {
    throw Error("Ejecutar solo en el workspace de Replit, fuera del deployment publicado");
  }
  const { Client } = require("@replit/object-storage");
  await run(await new Client().getBucket(), args[0] === "--copy");
}
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { localMetadata, run };
