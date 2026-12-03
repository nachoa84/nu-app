"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const catalog = require("../biblioteca-internacional-catalog.json");
const server = fs.readFileSync(path.join(root, "server.js"), "utf8");
const start = server.indexOf('app.use("/api/lumispa-boost-assets/:day/:index"');
const end = server.indexOf('app.use("/api/international-assets/', start);
assert.ok(start > 0 && end > start);
let handler;
vm.runInNewContext(server.slice(start, end), {
  app: { use(route, callback) { assert.equal(route, "/api/lumispa-boost-assets/:day/:index"); handler = callback; } },
  internationalLibraryCatalog: catalog,
  path,
  __dirname: root
});

function request(day, index, query = {}, method = "GET") {
  const response = {
    statusCode: 200,
    headers: {},
    status(value) { this.statusCode = value; return this; },
    set(key, value) { this.headers[key] = value; return this; },
    end() { return this; },
    sendFile(filename, done) { this.filename = filename; done(); }
  };
  handler({ params: { day: String(day), index: String(index) }, query, method }, response, error => { throw error; });
  return response;
}

test("los 21 materiales corresponden a cada día y al orden del catálogo", () => {
  const expected = [3, 5, 4, 4, 5];
  expected.forEach((count, dayIndex) => {
    const day = dayIndex + 1;
    assert.equal(catalog[`lumispa-boost/ar/${day}`].length, count);
    for (let index = 1; index <= count; index++) {
      const result = request(day, index);
      assert.equal(result.filename,
        path.join(root, "assets", "lumi-boost", `day-${String(day).padStart(2, "0")}`, catalog[`lumispa-boost/ar/${day}`][index - 1].filename));
      assert.ok(fs.statSync(result.filename).size > 0);
    }
  });
});

test("la ruta no sirve otros días, variantes ni escrituras", () => {
  for (const [day, index, query, method] of [[0, 1], [6, 1], [1, 4], [2, 1, { variant: "thumb" }], [5, 1, { poster: "first-frame" }]]) {
    assert.equal(request(day, index, query, method).statusCode, 404);
  }
  assert.equal(request(1, 1, {}, "POST").statusCode, 405);
  assert.equal(request(1, 1, {}, "HEAD").statusCode, 200);
});
