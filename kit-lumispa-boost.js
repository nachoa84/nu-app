"use strict";
const crypto = require("node:crypto");
const manifest = require("./kit-lumispa-boost-manifest.json");
const catalog = require("./biblioteca-internacional-catalog.json");

if (manifest.days !== 5 || manifest.count !== 21 || manifest.files.length !== 21) {
  throw Error("LumiSpa + Boost: manifest incompleto");
}
for (let day = 1; day <= 5; day++) {
  const approved = catalog[`lumispa-boost/ar/${day}`];
  const files = manifest.files.filter(file => file.day === day);
  if (!Array.isArray(approved) || approved.length !== files.length ||
      files.some((file, index) => file.index !== index + 1 || file.name !== approved[index].filename)) {
    throw Error(`LumiSpa + Boost: catálogo y manifest difieren en día ${day}`);
  }
}
const hash = crypto.createHash("sha256").update(JSON.stringify(manifest.files)).digest("hex");
const readyPath = `${manifest.prefix}/_ready-${hash}.json`;
const remotePath = item => `${manifest.prefix}/day-${String(item.day).padStart(2, "0")}/originals/${item.name}`;
module.exports = Object.freeze({ manifest, readyPath, remotePath });
