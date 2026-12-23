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

test("two templates have six nonoverlapping photo slots", () => {
  const ids = ["p0","p1","p2","p3","p4","p5"].sort();
  for (const name of ["mosaic","focus"]) {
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
  assert.equal(board.isTemplate("pairs"), false);
  assert.equal(board.normalizeTemplate("pairs"), "mosaic");
  assert.equal(board.isTemplate("__proto__"), false);
  assert.notDeepEqual(board.templateLayout("mosaic"),board.templateLayout("focus"));
  assert.deepEqual(board.templateLayout("unknown"), board.templateLayout("mosaic"));
});

test("slot assignment preserves explicit positions and keeps overflow without mixing types", () => {
  const items = [
    {photo:"a",slot:"p3"}, {text:"Frase",slot:"q2"}, {photo:"b"},
    {text:"Otra",slot:"p1"}, {photo:"c",slot:"p3"},
    ...Array.from({length:5}, () => ({photo:"extra"}))
  ];
  const slots = board.assignSlots(items);
  assert.deepEqual(slots.slice(0,5), ["p3","extra","p0","extra","p1"]);
  assert.equal(slots.filter(s => s === "extra").length, 4);
  assert.equal(new Set(slots.filter(s => s !== "extra")).size, 6);
  assert.deepEqual(board.assignSlots([{photo:"a",slot:"extra"}]), ["p0"]);
});


test("phone wallpaper uses the physical portrait aspect ratio in either orientation", () => {
  for (const [width,height,dpr] of [[393,852,3],[360,800,3],[430,932,3],[375,667,2],[720,1600,4],[800,360,3]]) {
    const size=board.wallpaperSize({width,height},dpr,true);
    assert.ok(size.width>=1080 && size.height<=3200);
    assert.ok(Math.abs(size.width/size.height-Math.min(width,height)/Math.max(width,height))<.001);
    assert.ok(size.height>size.width);
  }
  assert.deepEqual(board.wallpaperSize({width:393,height:852},3,true),{width:1179,height:2556});
  assert.deepEqual(board.wallpaperSize({width:1920,height:1080},1,false),{width:1080,height:2400});
  assert.deepEqual(board.wallpaperSize({},2,true),{width:1080,height:2400});
});

test("export keeps six positions with thin gaps for different phone screens", () => {
  for (const [w,h] of [[1080,1920],[1179,2556],[1080,2400],[1440,3200]]) for (const template of ["mosaic","focus"]) {
    const cells=board.templateWallLayout(template,w,h,8);
    assert.equal(cells.length,6);
    assert.deepEqual(cells.map(c=>c.id),["p0","p1","p2","p3","p4","p5"]);
    for (const a of cells) {
      assert.ok(a.w>0&&a.h>0&&a.x>=0&&a.y>=0&&a.x+a.w<=w+.001&&a.y+a.h<=h+.001);
      for(const b of cells.filter(c=>c!==a)) assert.ok(a.x+a.w<=b.x+.001||b.x+b.w<=a.x+.001||a.y+a.h<=b.y+.001||b.y+b.h<=a.y+.001);
    }
    assert.ok(cells.some(c=>Math.abs(c.x+c.w-w)<.001));
    assert.ok(cells.some(c=>Math.abs(c.y+c.h-h)<.001));
  }
});
test("legacy text and excluded photos do not shift export positions", () => {
  const items=[{photo:"photo3",slot:"p3"},{text:"Sueño anterior",slot:"q0"},{photo:"pexels",credit:{provider:"pexels"},slot:"p1"},{photo:"photo5",slot:"p5"}];
  assert.deepEqual(board.wallpaperItems(items).map(i=>i?.photo||null),[null,null,null,"photo3",null,"photo5"]);
  assert.equal(items[1].text,"Sueño anterior");
  assert.equal(items[1].slot,"q0");
});
test("wallpaper canvas matches selected template, image positions and device size", () => {
  const calls=[], fills=[];
  const ctx={fillRect(...args){fills.push(args)},fillText(){},save(){},restore(){},drawImage(...args){calls.push(args)}};
  const canvas={getContext:()=>ctx};
  const first={naturalWidth:1200,naturalHeight:800},last={naturalWidth:800,naturalHeight:1200};
  for (const template of ["mosaic","focus"]) {
    calls.length=0;fills.length=0;
    const size={width:1179,height:2556};
    board.drawWallpaper(canvas,[first,null,null,null,null,last],{template,size,title:""});
    assert.deepEqual([canvas.width,canvas.height],[1179,2556]);
    assert.equal(calls.length,2);assert.equal(fills.length,5);
    const cells=board.templateWallLayout(template,size.width,size.height,Math.round(size.width*.009));
    assert.deepEqual(calls[0].slice(5),[cells[0].x,cells[0].y,cells[0].w,cells[0].h]);
    assert.deepEqual(calls[1].slice(5),[cells[5].x,cells[5].y,cells[5].w,cells[5].h]);
    for (const args of calls) assert.ok(Math.abs(args[3]/args[4]-args[7]/args[8])<.001);
  }
});
