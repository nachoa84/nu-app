const test = require("node:test");
const assert = require("node:assert/strict");
const board = require("../dream-board-v1.js");

test("layout includes each image within the available area", () => {
  for (const [width, height] of [[1340, 2100], [2380, 1250]]) {
    for (const count of [1, 2, 3, 4, 5, 7, 10, 19, 30, 80]) {
      const cells = board.layout(count, width, height, 16);
      assert.equal(cells.length, count);
      for (const cell of cells) {
        assert.ok(cell.w > 0 && cell.h > 0);
        assert.ok(cell.x >= 0 && cell.y >= 0);
        assert.ok(cell.x + cell.w <= width + 0.001);
        assert.ok(cell.y + cell.h <= height + 0.001);
      }
      for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) {
        const a = cells[i], b = cells[j];
        assert.ok(a.x + a.w <= b.x + .001 || b.x + b.w <= a.x + .001 ||
          a.y + a.h <= b.y + .001 || b.y + b.h <= a.y + .001);
      }
    }
  }
  assert.deepEqual(board.layout(0, 100, 100, 5), []);
});

test("wallpaper layouts reach the edges and keep thin gaps", () => {
  for (const [width, height] of [[1440, 2560], [2560, 1440], [180, 320]]) {
    for (const style of ["mosaic", "grid", "feature"]) for (const count of [1, 2, 3, 4, 5, 6, 7, 8, 9, 13, 24]) {
      const cells = board.wallLayout(count, width, height, 1, style);
      assert.equal(cells.length, count);
      assert.ok(cells.some(c => c.x === 0));
      assert.ok(cells.some(c => c.y === 0));
      assert.ok(cells.some(c => Math.abs(c.x + c.w - width) < .001));
      assert.ok(cells.some(c => Math.abs(c.y + c.h - height) < .001));
      for (let i = 0; i < cells.length; i++) {
        const a = cells[i];
        assert.ok(a.w > 0 && a.h > 0 && a.x >= 0 && a.y >= 0);
        assert.ok(a.x + a.w <= width + .001 && a.y + a.h <= height + .001);
        for (const b of cells.slice(i + 1)) {
          assert.ok(a.x + a.w <= b.x + .001 || b.x + b.w <= a.x + .001 ||
            a.y + a.h <= b.y + .001 || b.y + b.h <= a.y + .001);
        }
      }
    }
  }
});

test("export draws every image at wallpaper dimensions", () => {
  const calls = [];
  const ctx = {
    createLinearGradient: () => ({ addColorStop() {} }),
    fillRect() {}, fillText() {}, save() {}, beginPath() {}, roundRect() {},
    clip() {}, restore() {}, drawImage(...args) { calls.push(args); }
  };
  const canvas = { getContext: () => ctx };
  const images = Array.from({ length: 5 }, () => ({ naturalWidth: 1200, naturalHeight: 800 }));
  board.draw(canvas, images, { orientation: "portrait", theme: "night", title: "Mis sueños" });
  assert.deepEqual([canvas.width, canvas.height], [1440, 2560]);
  assert.equal(calls.length, 5);
  for (const [image, sx, sy, sw, sh] of calls) {
    assert.ok(sx >= 0 && sy >= 0 && sw > 0 && sh > 0);
    assert.ok(sx + sw <= image.naturalWidth + .001);
    assert.ok(sy + sh <= image.naturalHeight + .001);
  }
  board.draw(canvas, images, { orientation: "landscape", theme: "sand", title: "" });
  assert.deepEqual([canvas.width, canvas.height], [2560, 1440]);
  assert.equal(calls.length, 10);
  board.draw(canvas, images, { orientation: "portrait", fit: "contain" });
  assert.equal(calls.length, 15);
  assert.equal(calls[10].length, 5);
  assert.ok(Math.abs(calls[10][3] / calls[10][4] - 1.5) < .001);
});

test("local writes are ordered, copied, and separated by account", async () => {
  const records = new Map();
  const db = {
    close() {}, createObjectStore() {},
    transaction() {
      const tx = { objectStore: () => ({
        put(value, id) {
          queueMicrotask(() => { records.set(JSON.stringify(id), structuredClone(value)); tx.oncomplete?.(); });
        },
        get(id) {
          const req = {};
          queueMicrotask(() => { req.result = records.get(JSON.stringify(id)); tx.oncomplete?.(); });
          return req;
        }
      }) };
      return tx;
    }
  };
  global.indexedDB = { open() {
    const request = { result: db };
    queueMicrotask(() => { request.onupgradeneeded?.(); request.onsuccess?.(); });
    return request;
  } };
  const dreams = [{ text: "Viaje", photo: "data:image/jpeg;base64,abc" }];
  const first = board.save("one", dreams);
  dreams[0].text = "Casa";
  const second = board.save("one", dreams);
  const third = board.save("two", [{ text: "Heladera", photo: "" }]);
  const blob = new Blob(["collage"], { type: "image/jpeg" });
  const walls = [{ id: "wall-1", title: "Mis sueños", orientation: "portrait", createdAt: "2026-12-18", blob }];
  const wallWrite = board.saveWallpapers("one", walls);
  walls[0].title = "Cambio posterior";
  dreams[0].text = "Cambio posterior";
  const read = board.load("one");
  const wallRead = board.loadWallpapers("one");
  await Promise.all([first, second, third, wallWrite]);
  assert.equal((await read)[0].text, "Casa");
  assert.equal((await board.load("two"))[0].text, "Heladera");
  assert.deepEqual(await board.load("unknown"), []);
  const saved = await wallRead;
  assert.equal(saved[0].title, "Mis sueños");
  assert.equal(await saved[0].blob.text(), "collage");
  assert.deepEqual(await board.loadWallpapers("two"), []);
  await board.saveWallpapers("one", []);
  assert.deepEqual(await board.loadWallpapers("one"), []);
  assert.equal((await board.load("one"))[0].text, "Casa");
  await board.save("one", [{text:"Mi viaje",photo:"data:image/jpeg;base64,abc",slot:"p3"}, {text:"Avanzo",slot:"q1"}]);
  const settingWrite = board.saveBoardSettings("one","focus");
  const settingRead = board.loadBoardSettings("one");
  await settingWrite;
  assert.deepEqual(await settingRead, [{template:"focus"}]);
  assert.deepEqual(await board.loadBoardSettings("two"), []);
  assert.deepEqual((await board.load("one")).map(d=>d.slot), ["p3","q1"]);
  await assert.rejects(board.saveBoardSettings("one","unknown"));
  delete global.indexedDB;
});

test("personal board keeps every photo and phrase in three balanced columns", () => {
  assert.deepEqual(board.mosaicColumns([]), []);
  const items = Array.from({ length: 30 }, (_, i) => i % 3
    ? { photo: "data:image/jpeg;base64," + i }
    : { text: "Voy paso a paso " + i, photo: "" });
  const columns = board.mosaicColumns(items);
  assert.equal(columns.length, 3);
  assert.deepEqual(columns.flat().map(t => t.index).sort((a,b) => a-b), items.map((_,i) => i));
  for (const tile of columns.flat()) assert.ok(tile.ratio >= 1 && tile.ratio <= 1.85);
  const heights = columns.map(c => c.reduce((sum,t) => sum + t.ratio + .035, 0));
  assert.ok(Math.max(...heights) - Math.min(...heights) <= 1.9);
});

test("three templates have nine nonoverlapping rectangular photo and phrase slots", () => {
  const ids = ["p0","p1","p2","p3","p4","p5","q0","q1","q2"].sort();
  for (const name of ["mosaic","focus","pairs"]) {
    assert.equal(board.isTemplate(name), true);
    const layout = board.templateLayout(name);
    assert.deepEqual(layout.cells.map(c => c.id).sort(), ids);
    const occupied = new Set();
    for (const cell of layout.cells) {
      assert.ok(cell.rows > 0 && cell.cols > 0);
      for (let y=cell.row; y<cell.row+cell.rows; y++) for (let x=cell.col; x<cell.col+cell.cols; x++) {
        assert.ok(y<layout.rows && x<layout.columns);
        assert.ok(!occupied.has(y+","+x), name+" overlaps");
        occupied.add(y+","+x);
      }
    }
    assert.equal(occupied.size, layout.rows*layout.columns);
  }
  assert.equal(board.isTemplate("__proto__"), false);
  assert.deepEqual(board.templateLayout("unknown"), board.templateLayout("mosaic"));
});

test("slot assignment preserves explicit positions and keeps overflow without mixing types", () => {
  const items = [
    {photo:"a",slot:"p3"}, {text:"Frase",slot:"q2"}, {photo:"b"},
    {text:"Otra",slot:"p1"}, {photo:"c",slot:"p3"},
    ...Array.from({length:5}, () => ({photo:"extra"}))
  ];
  const slots = board.assignSlots(items);
  assert.deepEqual(slots.slice(0,5), ["p3","q2","p0","q0","p1"]);
  assert.equal(slots.filter(s => s === "extra").length, 2);
  assert.equal(new Set(slots.filter(s => s !== "extra")).size, 8);
  assert.deepEqual(board.assignSlots([{photo:"a",slot:"extra"}]), ["p0"]);
});
