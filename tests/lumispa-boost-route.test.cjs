"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const kit = require("../kit-lumispa-boost");
const { run } = require("../scripts/organize-lumispa-boost-preview");
const root = path.resolve(__dirname, "..");
const code = fs.readFileSync(path.join(root, "server.js"), "utf8");
const start = code.indexOf('app.get("/api/lumispa-boost-status"');
const end = code.indexOf('app.use("/api/international-assets/', start);
assert.ok(start > 0 && end > start);

function fixture(ready = true) {
  const routes = new Map(), requested = [];
  vm.runInNewContext(code.slice(start, end), {
    app: { get: (route, handler) => routes.set(route, handler), use: (route, handler) => routes.set(route, handler) },
    lumiBoostKit: kit,
    async getAssetFileV108(name) {
      requested.push(name);
      if (name === kit.readyPath && ready) return { totalSize: 80 };
      const item = kit.manifest.files.find(file => kit.remotePath(file) === name);
      if (item && ready) return { totalSize: item.bytes, contentType: item.contentType, etag: '"verified"', file: { createReadStream: options => ({ name, options }) } };
      throw Object.assign(Error("missing"), { code: 404 });
    },
    shouldReturnNotModifiedV114: () => false,
    shouldHonorRangeV114: () => true,
    parseBotAssetRange: () => ({ start: 0, end: 31 }),
    pipeAssetStreamV108: (stream, response) => { response.stream = stream; return response; }
  });
  async function request(day, index, query = {}, method = "HEAD", headers = {}) {
    const response = {
      statusCode: 200, headers: {},
      status(value) { this.statusCode = value; return this; },
      set(key, value) { if (typeof key === "object") Object.assign(this.headers, key); else this.headers[key] = value; return this; },
      end() { return this; }
    };
    await routes.get("/api/lumispa-boost-assets/:day/:index")({ params: { day: String(day), index: String(index) }, query, method, headers }, response, error => { throw error; });
    return response;
  }
  return { routes, request, requested };
}

test("los 21 materiales se solicitan en orden desde almacenamiento organizado", async () => {
  const f = fixture();
  for (const item of kit.manifest.files) {
    const res = await f.request(item.day, item.index);
    assert.equal(res.statusCode, 200);
    assert.equal(res.headers["Content-Length"], String(item.bytes));
    assert.equal(f.requested.at(-1), kit.remotePath(item));
    assert.equal(res.stream, undefined);
    assert.ok(fs.statSync(path.join(root, "assets", "lumi-boost", `day-${String(item.day).padStart(2, "0")}`, item.name)).size);
  }
  const video = await f.request(5, 3, {}, "GET", { range: "bytes=0-31" });
  assert.equal(video.statusCode, 206);
  assert.equal(video.stream.options.end, 31);
});

test("sin carga verificada no se habilita la tarjeta ni se sirve contenido", async () => {
  const f = fixture(false);
  const status = { set() { return this; }, json(value) { this.body = value; return this; } };
  await f.routes.get("/api/lumispa-boost-status")({}, status, error => { throw error; });
  assert.equal(status.body.ready, false);
  for (const [day, index, query, method] of [[1, 1], [0, 1], [1, 4], [2, 1, { variant: "thumb" }], [1, 1, {}, "POST"]]) {
    assert.equal((await f.request(day, index, query, method)).statusCode, method === "POST" ? 405 : 404);
  }
});

test("el importador verifica todo el paquete sin escribir en modo lectura", async () => {
  const bucket = { file: () => ({ getMetadata: async () => { throw Object.assign(Error("missing"), { code: 404 }); } }) };
  const plans = await run(bucket, false, () => {});
  assert.equal(plans.length, 21);
  assert.equal(plans.filter(plan => plan.item.day === 5).length, 5);
});

test("una carga incompleta no activa la tarjeta", async () => {
  const data = new Map();
  let uploads = 0;
  const bucket = {
    file(name) { return {
      async getMetadata() {
        const metadata = data.get(name);
        if (!metadata) throw Object.assign(Error("missing"), { code: 404 });
        return [metadata];
      },
      async save(bytes) { data.set(name, { size: String(bytes.length) }); }
    }; },
    async upload(filename, options) {
      if (++uploads === 5) throw Error("Carga interrumpida");
      const item = kit.manifest.files.find(file => kit.remotePath(file) === options.destination);
      data.set(options.destination, { size: String(item.bytes), md5Hash: item.md5, contentType: item.contentType });
    }
  };
  await assert.rejects(run(bucket, true, () => {}), /Carga interrumpida/);
  assert.equal(data.has(kit.readyPath), false);
});
