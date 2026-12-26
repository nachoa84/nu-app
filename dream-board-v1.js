/* Local dream images and wallpaper export. Images never leave the device. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.NuDreamBoard = api;
})(typeof window !== "undefined" ? window : globalThis, function (root) {
  "use strict";

  const DB_NAME = "nu-app-dream-map-v1";
  const STORE = "maps";
  const actionPaths = {
    close:"M6 6l12 12M18 6 6 18", download:"M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4",
    share:"M12 16V3m-5 5 5-5 5 5M5 12v9h14v-9", save:"m5 12 4 4L19 6",
    delete:"M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"
  };
  function actionIcon(button, path, label) {
    button.setAttribute("aria-label", label);
    button.setAttribute("title", label);
    button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + actionPaths[path] + '"/></svg>';
    return button;
  }
  function labelledAction(button, path, label) {
    const wrapper = document.createElement("div"); wrapper.className = "nu-wall-labelled-action";
    const text = document.createElement("span"); text.textContent = label;
    wrapper.append(actionIcon(button, path, label), text); return wrapper;
  }
  let database;
  const writes = new Map();

  function openDatabase() {
    if (!database) {
      database = new Promise((resolve, reject) => {
        if (!root.indexedDB) { reject(new Error("IndexedDB unavailable")); return; }
        const request = root.indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = () => request.result.createObjectStore(STORE);
        request.onsuccess = () => {
          const db = request.result;
          db.onversionchange = () => { db.close(); database = null; };
          resolve(db);
        };
        request.onerror = () => reject(request.error || new Error("Database unavailable"));
        request.onblocked = () => reject(new Error("Database blocked"));
      }).catch(error => { database = null; throw error; });
    }
    return database;
  }

  async function readRecord(key, queueKey) {
    // A user can switch accounts and return while a previous write is pending.
    if (writes.has(queueKey)) await writes.get(queueKey).catch(() => {});
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const request = tx.objectStore(STORE).get(key);
      tx.oncomplete = () => resolve(Array.isArray(request.result) ? request.result : []);
      tx.onerror = tx.onabort = () => reject(tx.error || new Error("Read failed"));
    });
  }

  function writeRecord(key, queueKey, snapshot) {
    const previous = writes.get(queueKey) || Promise.resolve();
    const next = previous.catch(() => {}).then(async () => {
      const db = await openDatabase();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).put(snapshot, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = tx.onabort = () => reject(tx.error || new Error("Write failed"));
      });
    });
    writes.set(queueKey, next);
    next.finally(() => { if (writes.get(queueKey) === next) writes.delete(queueKey); }).catch(() => {});
    return next;
  }

  function load(id) { return readRecord(id, "map:" + id); }
  function save(id, dreams) {
    // Snapshot before queuing so subsequent edits cannot change this write.
    const snapshot = dreams.map(d => ({
      text: String(d.text || ""), photo: String(d.photo || ""),
      ...(d.credit?.provider === "pexels" ? {credit: {
        provider:"pexels",creator:String(d.credit.creator || "").slice(0,160),
        landing:String(d.credit.landing || "").slice(0,500)
      }} : {}),
      ...(isDreamSlot(d.slot) || d.slot === "extra" ? { slot: d.slot } : {})
    }));
    return writeRecord(id, "map:" + id, snapshot);
  }
  const photoSlots = Array.from({length:12}, (_,i) => "p"+i);
  // Each rectangular cell is [slot, column, row, width, height] on a 20x20 grid.
  // Both the editable board and exported wallpaper use this same geometry.
  const templateCells = {
    vision: [
      ["p0",0,0,1,35],["p1",1,0,1,45],["p2",2,0,1,35],
      ["p3",0,35,1,45],["p4",1,45,1,35],["p5",2,35,1,45],
      ["p6",0,80,1,36],["p7",1,80,1,46],["p8",2,80,1,35],
      ["p9",0,116,1,44],["p10",1,126,1,34],["p11",2,115,1,45]
    ],
    mosaic: [
      ["p0",0,0,15,10],["p1",15,0,5,10],
      ["p2",0,10,12,5],["p3",12,10,8,5],
      ["p4",0,15,15,5],["p5",15,15,5,5]
    ],
    focus: [
      ["p0",0,0,12,10],["p1",12,0,8,5],["p2",12,5,8,5],
      ["p3",0,10,8,5],["p4",8,10,12,5],
      ["p5",0,15,20,5]
    ]
  };
  // Legacy phrase IDs remain valid for stored records; they no longer occupy wallpaper slots.
  function isDreamSlot(slot) { return photoSlots.includes(slot) || ["q0","q1","q2"].includes(slot); }
  function isTemplate(id) { return id === "vision"; }
  function normalizeTemplate(id) { return "vision"; }
  function templateLayout(id) {
    id = normalizeTemplate(id);
    return { columns:id === "vision" ? 3 : 20, rows:id === "vision" ? 160 : 20, cells:templateCells[normalizeTemplate(id)].map(
      ([id,col,row,cols,rows]) => ({id,col,row,cols,rows})
    ) };
  }
  // Leave legacy phrases and overflow photos available outside the six-slot board.
  function assignSlots(items, template = "vision") {
    const available = templateLayout(template).cells.map(cell => cell.id);
    const used = new Set(), result = Array(items.length).fill("extra");
    items.forEach((item, i) => {
      if (item.photo && available.includes(item.slot) && !used.has(item.slot)) {
        result[i] = item.slot; used.add(item.slot);
      }
    });
    items.forEach((item, i) => {
      if (!item.photo || result[i] !== "extra") return;
      const slot = available.find(s => !used.has(s));
      if (slot) { result[i] = slot; used.add(slot); }
    });
    return result;
  }
  function wallpaperItems(items, template = "vision") {
    const slots = assignSlots(items, template);
    const result = Array(templateLayout(template).cells.length).fill(null);
    items.forEach((item, i) => {
      // Pexels imports retain their credit and are not eligible for wallpaper export.
      if (slots[i] !== "extra" && item.photo && !item.credit) {
        result[Number(slots[i].slice(1))] = item;
      }
    });
    return result;
  }
  function isMobileScreen() {
    const nav = root.navigator;
    return Boolean(nav?.userAgentData?.mobile || /Android|iPhone|iPad|iPod/i.test(nav?.userAgent || "") ||
      (nav?.maxTouchPoints > 0 && root.matchMedia?.("(pointer: coarse)")?.matches));
  }
  // Screen dimensions are CSS pixels. Use the device pixel ratio, keeping the exact
  // portrait aspect ratio, a useful minimum resolution, and a safe canvas size.
  function boardSize(template) { return {width:1080,height:1920}; }
  function wallpaperSize(screen = root.screen, dpr = root.devicePixelRatio, mobile = isMobileScreen()) {
    const width = Number(screen?.width), height = Number(screen?.height);
    if (!mobile || !Number.isFinite(width) || !Number.isFinite(height) ||
        width <= 0 || height <= 0) return {width:1080, height:2400};
    const short = Math.min(width,height), long = Math.max(width,height);
    if (long / short > 4 || long / short < 1.15) return {width:1080,height:2400};
    const ratio = Number.isFinite(Number(dpr)) && Number(dpr) > 0 ? Number(dpr) : 1;
    const scale = Math.min(3200 / long, Math.max(ratio,1080 / short));
    return {width:Math.round(short * scale),height:Math.round(long * scale)};
  }
  function templateWallLayout(id, width, height, gap) {
    const layout = templateLayout(id);
    const cells = layout.cells.map(c => ({
      x:c.col / layout.columns * width, y:c.row / layout.rows * height,
      w:c.cols / layout.columns * width, h:c.rows / layout.rows * height
    }));
    return insetCells(cells,width,height,gap,false).map((c,i) => ({...c,id:layout.cells[i].id}));
  }
  function loadBoardSettings(id) { return readRecord(["board-settings", id], "settings:" + id); }
  function saveBoardSettings(id, template) {
    if (!isTemplate(template)) return Promise.reject(new Error("Plantilla inválida."));
    return writeRecord(["board-settings", id], "settings:" + id, [{ template }]);
  }

  function loadWallpapers(id) { return readRecord(["wallpapers", id], "walls:" + id); }
  function saveWallpapers(id, wallpapers) {
    const snapshot = wallpapers.map(w => ({
      id: w.id, title: w.title, orientation: w.orientation, createdAt: w.createdAt, blob: w.blob
    }));
    return writeRecord(["wallpapers", id], "walls:" + id, snapshot);
  }

  function readImage(file) {
    return new Promise((resolve, reject) => {
      if (!file || (file.type && !file.type.startsWith("image/"))) {
        reject(new Error("Seleccioná una imagen válida.")); return;
      }
      const url = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => {
        try {
          if (!image.naturalWidth || !image.naturalHeight) throw new Error("Imagen inválida.");
          const scale = Math.min(1, 2048 / Math.max(image.naturalWidth, image.naturalHeight));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#f4f1eb";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.9));
        } catch (error) { reject(error); }
        finally { URL.revokeObjectURL(url); }
      };
      image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("No se pudo abrir la imagen.")); };
      image.src = url;
    });
  }

  // Balanced rows keep every picture visible at any image count.
  function layout(count, width, height, gap) {
    if (!Number.isInteger(count) || count < 1 || width <= 0 || height <= 0) return [];
    let best = null;
    const maxRows = Math.min(count, Math.ceil(Math.sqrt(count * 4)) + 3);
    for (let rows = 1; rows <= maxRows; rows++) {
      const rowCounts = Array.from({ length: rows }, (_, i) =>
        Math.floor(count / rows) + (i < count % rows ? 1 : 0));
      const cellHeight = (height - gap * (rows - 1)) / rows;
      if (cellHeight <= 0) continue;
      let score = 0, valid = true;
      for (const columns of rowCounts) {
        const cellWidth = (width - gap * (columns - 1)) / columns;
        if (cellWidth <= 0) { valid = false; break; }
        score += columns * Math.abs(Math.log((cellWidth / cellHeight) / 1.1));
      }
      if (valid && (!best || score < best.score)) best = { score, rowCounts, cellHeight };
    }
    if (!best) return [];
    const cells = [];
    best.rowCounts.forEach((columns, row) => {
      const w = (width - gap * (columns - 1)) / columns;
      for (let col = 0; col < columns; col++) {
        cells.push({ x: col * (w + gap), y: row * (best.cellHeight + gap), w, h: best.cellHeight });
      }
    });
    return cells;
  }

  // Edge-to-edge layouts. Each row is [height, relative column widths].
  function wallLayout(count, width, height, gap, style = "mosaic") {
    if (!Number.isInteger(count) || count < 1 || width <= 0 || height <= 0) return [];
    if (count === 1) return [{ x: 0, y: 0, w: width, h: height }];
    if (style === "grid") return layout(count, width, height, gap);
    const landscape = width > height;
    const baseWidth = landscape ? height : width, baseHeight = landscape ? width : height;
    const patterns = {
      2: [[.57, [1]], [.43, [1]]],
      3: [[.55, [.72, .28]], [.45, [1]]],
      4: [[.52, [.72, .28]], [.48, [.58, .42]]],
      5: [[.48, [.72, .28]], [.27, [.58, .42]], [.25, [1]]],
      6: [[.48, [.72, .28]], [.26, [.58, .42]], [.26, [.72, .28]]],
      7: [[.43, [.70, .30]], [.29, [.58, .42]], [.28, [1, 1, 1]]],
      8: [[.43, [.70, .30]], [.29, [1, 1, 1]], [.28, [1, 1, 1]]]
    };
    let rows = patterns[count];
    if (style === "feature") {
      const rest = layout(count - 1, baseWidth, baseHeight * .45, 0);
      const raw = [{ x: 0, y: 0, w: baseWidth, h: baseHeight * .55 },
        ...rest.map(c => ({ ...c, y: c.y + baseHeight * .55 }))];
      return insetCells(raw, baseWidth, baseHeight, gap, landscape);
    }
    if (!rows) {
      const rowCount = Math.ceil(count / (count > 18 ? 4 : 3));
      rows = Array.from({ length: rowCount }, (_, i) => [
        1 / rowCount, Array(Math.floor(count / rowCount) + (i < count % rowCount ? 1 : 0)).fill(1)
      ]);
    }
    const cells = [];
    let y = 0;
    for (const [fraction, weights] of rows) {
      const h = fraction * baseHeight, total = weights.reduce((a, b) => a + b, 0);
      let x = 0;
      for (const weight of weights) {
        const w = baseWidth * weight / total;
        cells.push({ x, y, w, h }); x += w;
      }
      y += h;
    }
    return insetCells(cells, baseWidth, baseHeight, gap, landscape);
  }
  function insetCells(cells, width, height, gap, transpose) {
    return cells.map(c => {
      const left = c.x > .001 ? gap / 2 : 0, top = c.y > .001 ? gap / 2 : 0;
      const right = c.x + c.w < width - .001 ? gap / 2 : 0;
      const bottom = c.y + c.h < height - .001 ? gap / 2 : 0;
      const cell = { x: c.x + left, y: c.y + top, w: Math.max(0, c.w - left - right), h: Math.max(0, c.h - top - bottom) };
      return transpose ? { x: cell.y, y: cell.x, w: cell.h, h: cell.w } : cell;
    });
  }

  function drawTile(ctx, image, x, y, w, h, radius, fit) {
    ctx.save();
    const r = Math.min(radius, w / 2, h / 2);
    if (r > 0) {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
      else {
        ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
      }
      ctx.clip();
    }
    if (fit === "contain") {
      ctx.fillStyle = "#87939e";
      ctx.fillRect(x, y, w, h);
      const scale = Math.min(w / image.naturalWidth, h / image.naturalHeight);
      const dw = image.naturalWidth * scale, dh = image.naturalHeight * scale;
      ctx.drawImage(image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    } else {
      const ratio = Math.max(w / image.naturalWidth, h / image.naturalHeight);
      const sw = w / ratio, sh = h / ratio;
      const sx = (image.naturalWidth - sw) / 2, sy = (image.naturalHeight - sh) / 2;
      ctx.drawImage(image, sx, sy, sw, sh, x, y, w, h);
    }
    ctx.restore();
  }

  function visionYear() { return Math.max(2027, new Date().getFullYear()); }
  // Coordinates follow the 900 × 1600 reference. The same artwork is used in the editor and export.
  function visionRays() {
    let seed = 41;
    const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const colors = ["#69c9bd","#ffffff","#ffffff"];
    return Array.from({length:48}, (_,i) => {
      const angle = i * Math.PI * 2 / 48 + (random() - .5) * .075;
      const start = 105 + random() * 130, end = start + 28 + random() * 108;
      const dx = Math.cos(angle), dy = Math.sin(angle) * 1.08;
      const width = 2 + random() * 6.5, px = -Math.sin(angle), py = Math.cos(angle);
      const point = (r,offset) => [450 + dx*r + px*offset,790 + dy*r + py*offset];
      return {color:colors[i%colors.length], opacity:.78,
        points:[point(start,0),point(start+(end-start)*.3,width),
          point(end-4,width*.46),point(end,0),point(start+(end-start)*.46,-width*.62)]};
    });
  }
  // Letter outlines from Satisfy, Copyright 2011 Font Diner, Inc., Apache-2.0.
  const visionLettering = ["M-373 -48Q-374.7 -47.4 -375.6 -47.6Q-376.4 -47.8 -376.9 -48.5Q-377.3 -49.2 -377.3 -50Q-377.4 -50.9 -377.3 -51.7Q-377.1 -52.4 -376.8 -53.4Q-376.5 -54.3 -376 -55.2Q-375.4 -56.1 -374.6 -56.7Q-373.9 -57.3 -372.6 -57.7Q-366.2 -59 -360.1 -59.6Q-354 -60.1 -349 -60.3Q-343.4 -60.6 -338.2 -60.6Q-337.1 -60.6 -335.9 -60.5Q-334.8 -60.5 -333.7 -60.5Q-332.4 -60.7 -331.6 -60.7Q-330.9 -60.7 -330.3 -60.6Q-326.2 -60.6 -321.8 -60.7Q-318.2 -60.9 -313.6 -61.2Q-309 -61.6 -304.5 -61.9Q-304 -61.2 -304.3 -59.9Q-304.4 -59.3 -304.5 -58.7Q-304.6 -58 -305.2 -57.4Q-305.6 -56.9 -306.2 -56.3Q-306.8 -55.7 -307.7 -55.3Q-312.5 -54.7 -316.9 -54.2Q-321.3 -53.8 -324.7 -53.5L-332.3 -53.2Q-334 -48.5 -336.5 -41.6Q-339 -34.8 -341.5 -27.2Q-344 -19.7 -346.2 -12.2Q-348.4 -4.8 -349.7 1.2Q-350.9 7 -352.1 12.5Q-352.6 14.9 -353.2 17.4Q-353.7 19.9 -354.2 22.4Q-354.6 24.8 -354.9 27Q-355.3 29.3 -355.5 31.1Q-357.7 31.9 -359.7 32.4Q-361.7 32.9 -363.2 33.2Q-365 33.6 -366.6 33.6Q-370 33.8 -370.8 33.3Q-371.5 32.8 -371 31.2Q-370.6 29.7 -368.7 23.3Q-368 20.6 -366.7 16.6Q-365.5 12.5 -363.9 6.7Q-362.2 0.9 -359.9 -6.8Q-357.6 -14.5 -354.7 -24.5L-346.1 -52.7Q-350.3 -52.3 -354.4 -51.8Q-358.5 -51.2 -362 -50.6Q-365.6 -49.9 -368.5 -49.2Q-371.4 -48.4 -373 -48ZM-277.3 -9.1Q-278.6 -5.1 -280.9 -1.5Q-283.2 2.2 -286.5 5.3Q-289.7 8.3 -293.8 10.5Q-297.9 12.8 -302.8 13.8Q-308.6 14.8 -312 13.5Q-315.4 12.2 -317.1 9.7Q-318.8 7.3 -319.2 4.2Q-319.6 1 -319.7 -1.7Q-319.8 -3.6 -319.2 -6Q-318.7 -8.4 -317.6 -11Q-316.6 -13.5 -314.9 -16.2Q-313.2 -18.8 -310.9 -21.2Q-310.1 -23.1 -308.4 -24.6Q-306.6 -26.3 -304.3 -27.5Q-302 -28.8 -299.4 -29.8Q-296.7 -30.8 -294.2 -31.2Q-293.8 -31.3 -293.4 -31.3Q-293 -31.3 -292.6 -31.2Q-290.8 -31.5 -288 -31.1Q-285.2 -30.7 -282.6 -29.3Q-279.9 -27.8 -278 -25.3Q-276.1 -22.7 -276 -18.8Q-275.9 -18 -276 -16.8Q-276.1 -15.7 -276.3 -14.9Q-273 -16 -269.6 -17.5Q-266.1 -18.9 -262.8 -20.2Q-259.5 -21.4 -256.8 -22.6Q-254 -23.7 -252.4 -24.6Q-251 -25.3 -250 -25.2Q-249 -25.1 -248.6 -24.5Q-248.1 -23.9 -248.4 -23.1Q-248.6 -22.2 -249.9 -21.4Q-250.6 -20.9 -253.4 -19.7Q-256.2 -18.3 -260.1 -16.6Q-264 -14.7 -268.6 -12.8Q-273.2 -10.5 -277.3 -9.1ZM-301.6 -20.1Q-302 -19.2 -302 -18.1Q-301.9 -16.5 -301.6 -14.8Q-301.3 -13.1 -300.1 -11.9Q-298.9 -10.7 -296.4 -10.2Q-293.9 -9.8 -289.6 -10.6Q-288.9 -10.8 -288.2 -11Q-287.5 -11.2 -286.8 -11.4Q-286.4 -12.8 -286.1 -13.9Q-285.7 -15 -285.8 -15.8Q-285.5 -17.8 -285.9 -19.7Q-286.2 -21.7 -287.1 -23.2Q-287.9 -24.7 -289.1 -25.6Q-290.3 -26.4 -292 -26.1Q-294.7 -25.6 -297.1 -24Q-299.6 -22.5 -301.6 -20.1ZM-310.1 -0.8Q-310 1.1 -309.7 2.8Q-309.4 4.5 -308.5 5.8Q-307.6 7 -306.2 7.6Q-304.7 8.2 -302.5 7.8Q-299.9 7.3 -297.8 6Q-295.8 4.7 -294.1 3Q-292.5 1.3 -291.2 -0.7Q-289.9 -2.8 -289 -4.9Q-289.9 -4.6 -290.9 -4.4Q-291.8 -4.1 -292.9 -3.9Q-298.3 -2.8 -302.2 -4.3Q-306.1 -5.9 -308.4 -9.1Q-309.1 -6.8 -309.7 -4.7Q-310.2 -2.6 -310.1 -0.8ZM-217.6 -3.4Q-218.2 -0.6 -218.7 2Q-219.3 4.6 -219.4 6.2Q-219.4 8.6 -218 10Q-216.5 11.3 -214.9 11.6Q-212.9 12 -210 11.1Q-207.2 10.1 -204 8.4Q-200.8 6.6 -197.7 4.4Q-194.5 2 -191.8 -0.2Q-189.2 -2.4 -187.3 -4.1Q-185.5 -5.8 -184.8 -6.3Q-184 -6.9 -183 -7.1Q-182.1 -7.3 -181.6 -7Q-181 -6.8 -181 -6Q-180.9 -5.3 -182 -4Q-183.7 -2.1 -186.3 0.5Q-188.8 3 -192 5.7Q-195.2 8.3 -198.7 10.7Q-202.2 13.1 -205.7 14.7Q-209.2 16.2 -212.5 16.9Q-215.8 17.5 -218.5 17Q-220.4 16.6 -222.2 15.4Q-224 14.2 -225.5 12.6Q-226.9 11 -227.7 9.2Q-228.6 7.4 -228.5 5.9Q-228.3 5.3 -228.1 3.7Q-233.9 6.7 -239.8 7.9Q-245.7 9.2 -251.2 8.2Q-253.2 8 -255.4 7Q-257.7 6.1 -259.5 4.3Q-261.3 2.7 -262.5 0Q-263.7 -2.6 -263.6 -6.3Q-263.3 -12 -260.7 -17.1Q-258 -22 -253.8 -25.2Q-249.7 -28.2 -244.3 -29.2Q-239 -30 -233.5 -28.5Q-231.1 -27.8 -229.1 -26.4Q-227.1 -25 -225.6 -23.3Q-224.2 -21.6 -223.2 -19.8Q-222.2 -18.1 -221.8 -16.6Q-220.9 -19.2 -220.1 -21.7Q-219.4 -24.2 -218.6 -26.4Q-217.3 -29.7 -215.9 -33.5Q-214.6 -36.8 -212.9 -41.1Q-211.2 -45.4 -209.1 -50.1Q-207.8 -50.7 -206.5 -50.9Q-205.3 -51.1 -204.1 -51.2Q-202.9 -51.4 -201.7 -51.3Q-200.3 -51.2 -199.2 -50.9Q-198.1 -50.6 -197.3 -49.5Q-196.5 -48.5 -196.1 -46.5Q-195.8 -44.5 -195.9 -41Q-196.1 -36.8 -197.8 -31.9Q-199.6 -27.1 -202.5 -21.9Q-205.4 -16.9 -209.2 -12.1Q-213.1 -7.3 -217.6 -3.4ZM-225.9 -4.1Q-225.3 -5.8 -224.9 -7.6Q-224.5 -9.3 -223.8 -11Q-224.1 -11 -224.3 -11Q-224.5 -10.9 -224.8 -10.9Q-226.3 -10.8 -226.9 -11.5Q-227.5 -12.2 -227.5 -13.4Q-227.6 -14 -227.8 -15.5Q-227.9 -17.1 -228.6 -18.8Q-229.3 -20.6 -230.6 -22.2Q-231.9 -23.8 -234.2 -24.4Q-237.4 -25.3 -240.7 -23.9Q-244 -22.5 -246.9 -19.9Q-249.7 -17.2 -251.6 -13.8Q-253.4 -10.3 -253.6 -7.4Q-253.8 -2.7 -251.7 -0.3Q-249.7 2.1 -246.3 2.7Q-243.8 3.3 -240.8 2.6Q-237.8 2 -235 0.8Q-232.2 -0.4 -229.8 -1.8Q-227.4 -3.2 -225.9 -4.1ZM-150.9 -0.6Q-152.1 3 -154.4 6.2Q-156.7 9.4 -160 11.8Q-163.2 14.3 -167.3 15.9Q-171.4 17.6 -176.4 18.1Q-182.1 18.6 -185.5 17.2Q-188.9 15.7 -190.6 13.3Q-192.3 10.9 -192.7 7.9Q-193.2 5 -193.2 2.4Q-193.3 0.6 -192.7 -1.6Q-192.2 -3.8 -191.1 -6.1Q-190.1 -8.4 -188.4 -10.8Q-186.7 -13.2 -184.4 -15.2Q-183.6 -16.9 -181.9 -18.2Q-180.1 -19.6 -177.8 -20.5Q-175.5 -21.5 -172.9 -22.2Q-170.2 -22.8 -167.7 -23Q-167.3 -23 -166.9 -22.9Q-166.5 -22.9 -166.1 -22.8Q-164.3 -22.8 -161.5 -22.1Q-158.7 -21.4 -156.1 -19.8Q-153.4 -18.2 -151.5 -15.7Q-149.6 -13.1 -149.5 -9.5Q-149.4 -8.7 -149.5 -7.7Q-149.6 -6.6 -149.8 -5.8Q-146.5 -6.7 -143.1 -7.9Q-139.6 -9 -136.3 -10.3Q-133 -11.5 -130.3 -12.8Q-127.5 -14.1 -125.9 -15.2Q-124.5 -16 -123.5 -16.1Q-122.5 -16.2 -122.1 -15.7Q-121.6 -15.3 -121.9 -14.4Q-122.1 -13.6 -123.4 -12.6Q-124.1 -12 -126.9 -10.4Q-129.7 -8.8 -133.6 -7Q-137.5 -5.1 -142.1 -3.4Q-146.7 -1.5 -150.9 -0.6ZM-175.1 -13.4Q-175.5 -12.5 -175.5 -11.6Q-175.4 -10.1 -175.1 -8.4Q-174.8 -6.8 -173.6 -5.6Q-172.4 -4.4 -169.9 -3.7Q-167.4 -3 -163.1 -3.3Q-162.4 -3.4 -161.7 -3.5Q-161 -3.6 -160.3 -3.7Q-159.9 -4.9 -159.6 -5.9Q-159.2 -6.9 -159.3 -7.7Q-159 -9.5 -159.4 -11.4Q-159.7 -13.2 -160.6 -14.7Q-161.4 -16.2 -162.6 -17.2Q-163.8 -18.1 -165.5 -18Q-168.2 -17.8 -170.6 -16.6Q-173.1 -15.4 -175.1 -13.4ZM-183.6 4Q-183.5 5.7 -183.2 7.3Q-182.9 9 -182 10.2Q-181.1 11.4 -179.7 12.1Q-178.2 12.7 -176 12.5Q-173.4 12.3 -171.4 11.3Q-169.3 10.3 -167.6 8.9Q-166 7.4 -164.7 5.7Q-163.4 3.9 -162.5 2.1Q-163.5 2.3 -164.4 2.4Q-165.3 2.5 -166.4 2.6Q-171.8 3 -175.7 1.3Q-179.7 -0.5 -181.9 -3.7Q-182.6 -1.6 -183.1 0.3Q-183.6 2.3 -183.6 4ZM-92.4 2.2Q-93.9 1.5 -94.6 0.6Q-95.3 -0.3 -95.6 -1.1Q-95.9 -2.1 -95.7 -3.2Q-95.1 -4.6 -94 -5.9Q-93.1 -7.1 -91.4 -8.5Q-89.8 -9.9 -87 -11.5Q-85.3 -14.9 -83.9 -18.5Q-82.5 -22.2 -81.5 -25.1Q-80.3 -28.6 -79.5 -32Q-76.2 -40.8 -76.2 -45.8Q-76.2 -50.8 -76.7 -52.3Q-76.9 -52.9 -77 -53.6Q-77.3 -54.1 -77.6 -54.7Q-77.8 -55.4 -78.1 -55.9Q-76.6 -56.9 -75.4 -57.5Q-74.2 -58.2 -73.4 -58.5Q-72.4 -59 -71.6 -59.3Q-68.3 -60.4 -65.5 -61Q-62.6 -61.5 -62.3 -60.7Q-62.1 -60.3 -61.9 -59.1Q-61.6 -57.9 -61.5 -56.1Q-61.5 -54.3 -61.8 -52.1Q-62.2 -49.8 -63.2 -47.2Q-64.1 -44.9 -65.7 -40.8Q-67.1 -37.2 -69.5 -31.3Q-71.8 -25.3 -75.7 -15.9Q-71.5 -17.8 -66.4 -19.6Q-61.4 -21.1 -56.1 -22.2Q-50.8 -23 -45.6 -23.1Q-40.3 -22.9 -35.8 -22.1Q-34.9 -21.9 -34.6 -21.3Q-34.2 -20.7 -34.5 -20.2Q-34.9 -19.7 -36.1 -19.4Q-37.2 -19.1 -39.5 -19.3Q-42.3 -19.4 -45.7 -19.5Q-49 -19.4 -52.6 -18.9Q-56.2 -18.3 -59.7 -17.4Q-63.2 -16.4 -66.3 -15.1Q-68.6 -14.1 -71 -13.1Q-73 -12.2 -75.1 -11.1Q-77.3 -10 -78.7 -9.2L-81.7 -1.7Q-73.4 0.3 -68.8 3.5Q-64.3 6.8 -62.2 9.9Q-59.7 13.6 -59.2 17.3Q-59.1 21.4 -60.8 25.8Q-62.5 30.2 -65.4 34.4Q-68.3 38.7 -72.2 42.7Q-76.1 46.8 -80.5 50.1Q-84.8 53.3 -89.4 55.5Q-93.9 57.5 -98 57.8Q-101 58 -103 57.2Q-105 56.3 -106 54.8Q-107.1 53.3 -107.3 51.3Q-107.5 49.3 -106.8 47.3Q-106.3 45.3 -104.7 39.8Q-103.3 35.2 -100.3 26.3Q-97.4 17.3 -92.4 2.2ZM-83.9 4.8Q-85.7 9.9 -87.1 14.1Q-88.4 18.4 -89.3 21.5Q-90.5 25.2 -91.1 28.2Q-92.2 31.9 -93.4 35.6Q-94.7 39.3 -95.3 42.2Q-96 45 -95.8 46.7Q-95.6 48.3 -93.9 48.1Q-89.8 47.5 -85.5 44.3Q-81.1 41.1 -77.6 36.8Q-74 32.6 -71.8 28Q-69.5 23.5 -69.6 20Q-69.8 16.2 -71.7 12.8Q-73 11.1 -74.8 9.6Q-76.4 8.3 -78.6 7Q-80.9 5.6 -83.9 4.8ZM-30.4 9.1Q-35.8 8 -39.2 6.4Q-42.6 4.8 -44.6 3Q-46.5 1.2 -47.4 -0.8Q-48.2 -2.7 -48.3 -4.3Q-48.4 -7.2 -47.7 -10.3Q-47.2 -13.4 -46.3 -16.1Q-45.4 -18.7 -44.6 -20.6Q-43.9 -22.4 -43.7 -22.9Q-42.5 -25.5 -40.5 -27.3Q-38.5 -29.1 -34.9 -29.3Q-33.5 -29.2 -32 -29.1Q-30.7 -29 -29.3 -28.7Q-28 -28.4 -26.9 -27.9Q-30.5 -22.1 -32.5 -18.2Q-34.5 -14.2 -35.6 -11.6Q-36.7 -8.7 -37 -6.8Q-37.5 -2.7 -35.6 -0.2Q-33.7 2.3 -28.1 3.5Q-24.4 4.4 -21.1 3.4Q-17.8 2.4 -15.1 0.2Q-15.5 -1.5 -15.6 -3.1Q-15.7 -6.2 -15 -9Q-14.3 -11.7 -13.4 -14Q-12.4 -16.3 -11.3 -18.1Q-10.1 -19.8 -9.3 -20.8Q-7.8 -22.8 -6.6 -23Q-5.3 -23.3 -2.5 -22.9Q-1.4 -22.8 -0.6 -22.7Q0.1 -22.5 0.7 -22.3Q2.4 -21.8 2.5 -20.9Q2.5 -19.3 2.3 -16.3Q2.1 -13.2 0.8 -10.1Q-0.1 -7.5 -0.9 -5.8Q-1.8 -4 -2.6 -2.9Q-3.4 -1.7 -4.2 -1.1Q-5 -0.4 -5.7 0.1Q-5.3 3.1 -4.8 4.9Q-4.4 6.7 -3.7 7.8Q-3 8.8 -2.1 9.4Q-1.2 9.9 -0.1 10.1Q1.9 10.4 4.5 9.5Q7.2 8.6 10 6.9Q12.8 5.1 15.6 2.8Q18.5 0.5 20.8 -1.7Q23.1 -3.9 24.7 -5.6Q26.4 -7.3 26.8 -7.7Q27.7 -8.6 28.7 -8.9Q29.6 -9.1 30.1 -8.8Q30.7 -8.5 30.8 -7.8Q30.9 -7 30.2 -6.1Q27.5 -2.2 23.5 2.2Q19.5 6.4 14.9 9.8Q10.3 13 5.5 14.8Q0.8 16.3 -3.4 15.5Q-7.2 14.7 -9.4 12.3Q-11.7 10 -13.3 6.2Q-16.5 8.9 -20.8 9.6Q-25.1 10.3 -30.4 9.1ZM61.6 18Q58.4 18 56 17.2Q53.6 16.4 52.2 15Q50.7 13.6 50.3 11.8Q49.8 10 50.4 7.8Q50.8 6.4 51.7 4Q52.6 1.6 53.6 -1.1Q54.6 -3.9 55.4 -6.7Q56.2 -9.5 56.4 -11.7Q56.6 -14 56 -15.5Q55.4 -16.9 53.6 -16.8Q51.3 -16.7 49 -15.6Q46.6 -14.4 44.2 -12.4Q41.8 -10.5 39.4 -8Q37 -5.4 34.7 -2.8Q33.5 0.7 32.8 3.2Q32 5.8 31.4 7.9Q30.9 10 30.4 11.5Q29.8 13.1 29.5 14.5Q29.1 15.5 27 16.5Q24.9 17.5 22.5 18.1Q20.1 18.7 18.4 18.6Q16.6 18.6 16.9 17.7Q17 17.1 17.7 15.1Q18.4 13 19.4 10.3Q20.4 7.5 21.4 4.3Q22.4 1.1 23.3 -1.7Q23.9 -4 24.7 -6.8Q25.3 -9.2 26.3 -12.4Q27.2 -15.6 28.5 -19.5Q29.5 -20.1 30.5 -20.5Q31.6 -21 32.7 -21.3Q33.8 -21.6 35.1 -21.8Q36.2 -21.9 37.3 -21.9Q38.3 -21.9 39.4 -21.7Q40.5 -21.6 41.3 -21.1Q40.9 -20.4 40.4 -19.1Q39.9 -17.8 39.4 -16.4Q38.9 -14.7 38.1 -13Q39.8 -14.9 42.1 -16.9Q44.4 -19 47.1 -20.6Q49.8 -22.3 52.8 -23.4Q55.9 -24.4 59.1 -24.5Q61.8 -24.5 64 -23.4Q66.1 -22.3 67.4 -20.3Q68.6 -18.3 68.9 -15.6Q69.2 -12.8 68.1 -9.6L66.6 -5.2Q66 -3.1 65 -0.3Q64.1 2.6 62.6 6Q61.8 8.2 62.1 9.8Q62.4 11.4 64.9 11.4Q67.4 11.5 71.2 9.4Q75 7.4 78.9 4.4Q82.7 1.5 86.2 -1.7Q89.6 -4.9 91.4 -6.9Q92.6 -8.2 93.7 -8.6Q94.8 -9 95.5 -8.7Q96.1 -8.4 96.1 -7.4Q96.2 -6.3 95.1 -4.7Q94.1 -3.2 92.2 -0.9Q90.2 1.4 87.5 4Q84.7 6.5 81.6 9Q78.4 11.6 75 13.6Q71.5 15.6 68.1 16.8Q64.7 18.1 61.6 18ZM110.1 12.2Q114.5 11.6 119.7 8.1Q124.9 4.5 129.8 0Q134.7 -4.6 138.8 -9.1Q142.8 -13.5 144.9 -16Q146.1 -17.6 147.2 -18.1Q148.3 -18.5 148.9 -18.1Q149.5 -17.7 149.4 -16.6Q149.3 -15.5 148.2 -14Q147.2 -12.6 145 -9.9Q142.7 -7.2 139.6 -3.8Q136.6 -0.3 132.6 3.4Q128.7 7.2 124.4 10.5Q120.1 13.7 115.5 16.1Q110.9 18.2 106.4 18.8Q100.2 19.2 96 17.6Q91.8 15.9 89.2 13.2Q86.7 10.5 85.6 7.3Q84.5 4.1 84.4 0.9Q84.3 -2.2 86.1 -6.8Q88 -11.4 91.7 -15.7Q95.5 -20 101.3 -23.4Q107.1 -27 115.1 -28.1Q119.6 -29 122.9 -27.4Q126.1 -25.9 126.1 -22Q126.2 -20.2 125.4 -18.2Q124.6 -16.3 123.2 -14.6Q121.8 -12.9 120 -11.7Q118.1 -10.5 115.8 -10.1Q114 -9.8 113.1 -10.6Q112.1 -11.4 111.9 -12.6Q111.6 -13.9 111.8 -15.1Q112 -16.4 112.2 -16.8Q112.9 -17.6 113.7 -18.1Q114.6 -18.5 115.7 -19.1Q116.5 -19.6 117 -20.3Q117.5 -21 117.5 -21.7Q117.4 -22.4 116.9 -22.8Q116.3 -23.2 115 -23Q113.7 -22.8 110.5 -20.8Q107.2 -18.9 103.8 -15.7Q100.5 -12.6 97.9 -8.1Q95.4 -3.7 95.4 2.1Q95.4 5.5 96.9 7.6Q98.3 9.7 100.5 10.8Q102.6 11.9 105.2 12.2Q107.8 12.5 110.1 12.2ZM167.9 -53Q167.5 -52 166.3 -51Q165.1 -50 163.7 -49.4Q162.2 -48.8 160.7 -48.5Q159.1 -48.3 158.1 -48.9Q155.1 -50.3 154.9 -52.1Q154.7 -54 156.1 -55.8Q157.4 -57.5 159.5 -58.7Q161.6 -59.9 163.1 -60.1Q164.7 -60.2 165.8 -59.5Q166.8 -58.8 167.4 -57.7Q168 -56.6 168.1 -55.3Q168.3 -54 167.9 -53ZM149.1 -30.7Q149.8 -31.4 151.7 -32.1Q153.7 -32.8 155.8 -33.2Q157.9 -33.6 159.7 -33.8Q161.4 -33.9 161.7 -33.8Q161.8 -33.7 161.1 -31.6Q160.3 -29.6 159.1 -26.8Q157.9 -24 156.6 -21.1Q155.3 -18.1 154.6 -16.2Q154 -14.3 153.1 -11.9Q152.1 -9.5 151.4 -7.2Q150.7 -4.9 150.5 -2.9Q150.3 -1 151 -0.1Q151.8 1 152.6 1.4Q153.5 1.7 154.5 1.6Q157.3 1.3 161.5 -1.2Q165.7 -3.5 170.1 -6.4Q174.4 -9.1 178.1 -11.7Q181.8 -14.2 183.6 -15.7Q184.7 -16.4 185.9 -16.5Q187.1 -16.5 187.9 -15.9Q188.7 -15.4 188.8 -14.5Q188.8 -13.5 187.9 -12.6Q185.7 -10.3 181.5 -7.3Q177.2 -4.2 172.4 -1.2Q167.6 2 163 4.5Q158.3 7.3 155.4 7.7Q153 8.1 150.6 7.8Q148.3 7.6 146.3 6.8Q144.4 6 143.1 4.7Q141.8 3.5 141.6 1.8Q141.1 -0.7 141.4 -5.2Q141.7 -9.7 142.6 -14.5Q143.6 -19.4 145.3 -23.9Q146.9 -28.3 149.1 -30.7ZM219.5 -0.5Q218.2 3.1 215.9 5.9Q213.6 8.8 210.4 10.6Q207.1 12.3 203 12.7Q198.9 13.1 194 12Q188.2 10.7 184.8 8.2Q181.5 5.9 179.8 3Q178.1 0.2 177.6 -3Q177.2 -6.1 177.1 -8.8Q177 -10.7 177.6 -12.9Q178.2 -15.1 179.2 -17.3Q180.3 -19.5 182 -21.6Q183.6 -23.6 186 -25.1Q186.8 -26.5 188.5 -27.4Q190.2 -28.3 192.5 -28.5Q194.8 -28.8 197.5 -28.6Q200.1 -28.3 202.7 -27.7Q203.1 -27.6 203.4 -27.4Q203.8 -27.2 204.2 -27Q206.1 -26.5 208.8 -25Q211.6 -23.6 214.3 -21.3Q216.9 -19.2 218.8 -16.2Q220.8 -13.3 220.9 -9.5Q220.9 -8.7 220.8 -7.6Q220.7 -6.5 220.6 -5.8Q223.8 -6.3 227.3 -7.3Q230.8 -8.4 234 -9.7Q237.3 -11.1 240.1 -12.6Q242.8 -14.1 244.5 -15.3Q245.9 -16.2 246.8 -16.3Q247.8 -16.4 248.3 -15.9Q248.7 -15.5 248.4 -14.6Q248.2 -13.7 247 -12.6Q246.3 -12 243.4 -10.2Q240.6 -8.4 236.7 -6.4Q232.9 -4.4 228.3 -2.6Q223.7 -1 219.5 -0.5ZM195.2 -20.3Q194.8 -19.5 194.9 -18.5Q194.9 -16.9 195.2 -15.1Q195.6 -13.3 196.7 -11.6Q197.9 -10 200.4 -8.4Q202.9 -6.9 207.3 -5.9Q208 -5.8 208.7 -5.7Q209.4 -5.6 210.1 -5.6Q210.5 -6.8 210.8 -7.7Q211.1 -8.7 211.1 -9.5Q211.3 -11.3 211 -13.3Q210.6 -15.3 209.8 -17.1Q209 -18.9 207.7 -20.1Q206.5 -21.4 204.8 -21.8Q202.1 -22.4 199.7 -22Q197.3 -21.6 195.2 -20.3ZM186.7 -4.9Q186.8 -3.2 187.1 -1.4Q187.5 0.4 188.4 2Q189.3 3.5 190.7 4.7Q192.1 5.8 194.4 6.3Q196.9 6.9 199 6.6Q201.1 6.3 202.7 5.3Q204.4 4.4 205.7 2.9Q206.9 1.5 207.9 -0.2Q206.9 -0.3 206 -0.4Q205.1 -0.6 203.9 -0.8Q198.6 -2.1 194.6 -5.2Q190.7 -8.4 188.5 -12.4Q187.7 -10.5 187.2 -8.6Q186.7 -6.7 186.7 -4.9ZM277 17.2Q273.7 17.1 271.4 16.3Q269 15.5 267.6 14.1Q266.1 12.8 265.6 11.1Q265.2 9.3 265.8 7.3Q266.2 6 267.1 3.8Q268 1.5 269 -1.1Q270 -3.6 270.8 -6.2Q271.6 -8.8 271.8 -10.9Q272 -13 271.4 -14.4Q270.8 -15.8 269 -15.9Q266.7 -15.9 264.4 -14.9Q262 -13.9 259.6 -12.2Q257.2 -10.4 254.8 -8.1Q252.4 -5.8 250.1 -3.3Q248.9 0 248.2 2.5Q247.4 5 246.8 7Q246.3 9 245.7 10.5Q245.2 12 244.8 13.4Q244.5 14.3 242.4 15.3Q240.3 16.3 237.9 17Q235.5 17.6 233.8 17.6Q232 17.5 232.3 16.7Q232.4 16.1 233.1 14.1Q233.8 12.1 234.8 9.3Q235.7 6.6 236.8 3.5Q237.8 0.4 238.7 -2.4Q239.3 -4.7 240.1 -7.4Q240.7 -9.7 241.7 -12.8Q242.6 -15.9 243.9 -19.6Q244.9 -20.2 245.9 -20.5Q247 -20.9 248.1 -21.1Q249.2 -21.4 250.5 -21.6Q251.6 -21.6 252.7 -21.5Q253.7 -21.5 254.8 -21.3Q255.9 -21 256.7 -20.6Q256.3 -19.9 255.8 -18.7Q255.3 -17.5 254.7 -16.1Q254.2 -14.6 253.4 -13Q255.2 -14.7 257.5 -16.5Q259.8 -18.4 262.4 -19.8Q265.1 -21.2 268.2 -22.1Q271.3 -22.9 274.5 -22.7Q277.2 -22.6 279.4 -21.4Q281.5 -20.3 282.8 -18.3Q284 -16.4 284.3 -13.9Q284.6 -11.3 283.4 -8.4L282 -4.4Q281.4 -2.4 280.4 0.2Q279.5 2.8 278 5.9Q277.2 8 277.5 9.5Q277.8 11 280.3 11.1Q282.8 11.3 286.6 9.4Q290.4 7.6 294.3 5Q298.1 2.4 301.6 -0.5Q305 -3.4 306.7 -5.2Q308 -6.4 309.1 -6.8Q310.2 -7.2 310.8 -6.9Q311.5 -6.6 311.5 -5.7Q311.5 -4.7 310.5 -3.2Q309.5 -1.9 307.6 0.3Q305.6 2.4 302.8 4.7Q300.1 7 297 9.3Q293.8 11.6 290.3 13.4Q286.9 15.2 283.5 16.2Q280.1 17.3 277 17.2ZM373.3 -13.3Q371.4 -11.2 368.4 -8.1Q365.4 -4.9 362.2 -1.6Q359 1.9 355.9 4.9Q352.8 7.9 350.7 9.4Q349.3 10.3 347.5 11.2Q345.7 12 343.8 12.6Q341.9 13.2 340.2 13.3Q338.5 13.5 337.2 13.3Q335.9 12.9 335 11.9Q334.3 11 333.6 9.5Q332.9 7.9 333 5.4Q329.7 9.8 325.7 12.4Q321.7 15 318 16.2Q313.8 17.5 309.6 17.8Q307.7 17.8 305.4 16.9Q303.1 15.9 301.5 14Q299.9 12 299.3 8.9Q298.8 5.8 300.2 1.7Q302 -3.9 306.1 -8.4Q310.3 -13.1 315.2 -16.5Q320.2 -20.2 325.1 -22.5Q330 -25.1 333.2 -25.5Q337 -25.9 339.4 -25.5Q341.5 -25.1 342.1 -23.4Q342.8 -21.8 340 -18Q341.9 -18.8 343.3 -19.2Q344.6 -19.7 345.3 -19.9Q346.2 -20.1 346.5 -20.1Q346.6 -19.9 346.6 -19.3Q346.6 -18.7 346.3 -17Q345.9 -15.3 345.1 -12.4Q344.4 -9.5 343.1 -4.9Q342.9 -4 342.7 -3.2Q342.5 -2.5 342.3 -1.7Q342.1 -1 341.9 0Q341.6 1 341.2 2.5Q341.1 3.4 341.2 4.4Q341.3 5.3 341.8 6.1Q342.2 6.8 343.2 7.1Q344.1 7.3 345.8 6.9Q347.2 6.5 349.4 4.8Q351.6 3.1 354.1 0.6Q356.6 -1.8 359.3 -4.6Q361.9 -7.4 364.3 -9.9Q366.6 -12.3 368.4 -14.2Q370.3 -16 371.1 -16.8Q372.2 -17.8 373.3 -18Q374.4 -18.2 375 -17.7Q375.6 -17.2 375.3 -16Q375 -14.9 373.3 -13.3ZM332.2 -0.4Q332.8 -2.4 333.7 -5.2Q334.6 -7.9 335.3 -10.4Q335.9 -12.8 336.2 -14.5Q336.5 -16.1 335.9 -15.8Q335.2 -15.6 334.4 -15.2Q333.7 -14.9 332.6 -14.5Q331.5 -14.2 330.3 -13.8Q331.4 -15.5 331.6 -16.5Q331.8 -17.6 331.6 -18.1Q331.4 -18.7 331 -19Q329.4 -19.5 325.6 -16.7Q321.8 -14 316.9 -7.7Q314.9 -5.1 313.7 -2.3Q312.6 0.5 312.2 2.9Q311.7 5.4 312.1 7.2Q312.4 9 313.3 9.5Q314.9 10.5 316.8 10.3Q318.8 10.1 320.8 9.2Q322.9 8.3 324.9 6.9Q326.9 5.5 328.4 4Q330 2.5 331.1 1.3Q332.1 0.1 332.2 -0.4Z","M-202.9 -1.1Q-204.7 0.8 -207.5 3.6Q-210.2 6.3 -213.2 8.9Q-216.2 11.4 -219.1 13.4Q-221.9 15.3 -223.9 15.9Q-225.1 16.3 -226.8 16.4Q-228.5 16.5 -230.3 16.3Q-232 16.1 -233.6 15.6Q-235.2 15.1 -236.4 14.4Q-237.5 13.6 -238.4 12.3Q-239.1 11.2 -239.7 9.6Q-240.3 7.9 -240.3 5.6Q-243.3 8.5 -247 9.7Q-250.7 10.9 -254.1 11.3Q-258 11.7 -261.9 11.5Q-263.7 11.3 -265.8 10.4Q-267.9 9.4 -269.4 7.5Q-270.9 5.7 -271.4 2.9Q-271.9 0 -270.6 -3.9Q-268.9 -9.1 -265.1 -13.2Q-261.3 -17.1 -256.7 -19.6Q-252.1 -22 -247.6 -22.8Q-243.1 -23.5 -240.1 -22.8Q-236.5 -21.7 -234.3 -20.4Q-232.4 -19.2 -231.8 -17.4Q-231.1 -15.7 -233.8 -13.3Q-232 -13.3 -230.7 -13.2Q-229.5 -13.1 -228.9 -13Q-228.1 -12.9 -227.8 -12.7Q-227.7 -12.6 -227.6 -12Q-227.6 -11.4 -228 -10Q-228.3 -8.6 -229 -6.2Q-229.7 -3.8 -230.9 0Q-231.1 0.7 -231.3 1.4Q-231.5 2 -231.6 2.6Q-231.8 3.2 -232 4Q-232.3 4.9 -232.6 6.1Q-232.7 6.9 -232.6 7.8Q-232.5 8.7 -232.1 9.5Q-231.7 10.4 -230.8 11Q-230 11.6 -228.4 11.9Q-227.1 12.1 -225.1 11.2Q-223 10.4 -220.7 8.9Q-218.4 7.4 -216 5.5Q-213.5 3.5 -211.3 1.6Q-209.2 -0.4 -207.5 -2Q-205.8 -3.6 -205 -4.4Q-204 -5.3 -202.9 -5.5Q-201.9 -5.8 -201.4 -5.3Q-200.8 -4.9 -201.1 -3.8Q-201.4 -2.7 -202.9 -1.1ZM-241 -0.1Q-240.4 -1.7 -239.6 -3.8Q-238.7 -6 -238.2 -8.1Q-237.6 -10.1 -237.3 -11.5Q-237 -12.9 -237.5 -12.9Q-238.2 -12.9 -239 -12.9Q-239.6 -12.8 -240.6 -12.9Q-241.7 -13 -242.7 -13.1Q-241.7 -14.2 -241.6 -15.1Q-241.4 -16 -241.5 -16.5Q-241.7 -17.2 -242.1 -17.6Q-243.6 -18.6 -247.1 -17.2Q-250.6 -15.8 -255.1 -11.1Q-257 -9.1 -258.1 -6.7Q-259.2 -4.2 -259.5 -2Q-259.9 0.2 -259.6 1.9Q-259.3 3.6 -258.5 4.2Q-257 5.4 -255.2 5.5Q-253.4 5.8 -251.5 5.4Q-249.6 5.1 -247.8 4.3Q-245.9 3.6 -244.5 2.8Q-243 1.9 -242.1 1.1Q-241.1 0.4 -241 -0.1ZM-113 3.5Q-113.1 1.6 -112.6 -0.9Q-112.1 -3.3 -111.2 -5.8Q-110.4 -8.3 -109.6 -10.7Q-108.8 -13.1 -108.2 -15Q-107.5 -17.3 -108.4 -18.7Q-109.4 -20 -111.6 -20.2Q-112.6 -20.3 -115.6 -19.3Q-118.7 -18.4 -122.2 -15.6Q-125.6 -12.9 -128.9 -7.9Q-132.2 -2.9 -133.9 5.1Q-136.3 5.8 -138.6 6Q-139.7 6.1 -140.6 6.2Q-143.2 6.3 -144 5.6Q-144.8 5 -143.9 2.3Q-143.4 1.1 -142.1 -1.7Q-140.8 -4.5 -139.7 -7.8Q-138.5 -11 -137.6 -14.3Q-136.7 -17.5 -136.8 -20Q-136.8 -21.7 -137.7 -22.3Q-138.6 -23 -140.1 -23Q-141.3 -23 -144 -22.1Q-146.7 -21.1 -150 -18.3Q-153.3 -15.3 -156.5 -10.3Q-159.7 -5.2 -161.8 2.6L-161.8 2.4Q-162 3.2 -162.3 3.9Q-162.5 4.6 -162.6 5.3Q-162.7 6.1 -163 6.7L-169.4 10.2Q-170.1 10.5 -171.1 10.9Q-172 11.2 -172.9 11.1Q-173.7 11 -174.2 10.2Q-174.6 9.3 -174 7.2L-166.5 -18Q-166.2 -19.3 -166 -20.4Q-165.7 -21.4 -165.7 -22.4Q-165.7 -23.3 -166 -23.9Q-163.8 -25.1 -162.1 -25.8Q-160.4 -26.5 -159.4 -26.9Q-158.1 -27.4 -157.2 -27.5Q-153 -28.1 -154.2 -23Q-154.7 -21.5 -155.7 -18.6Q-153.3 -21.1 -150.5 -23.3Q-147.8 -25.5 -145 -27.1Q-142.2 -28.7 -139.2 -29.6Q-136.3 -30.4 -133.5 -30.3Q-131.3 -30.1 -129.7 -29.1Q-128.2 -28.1 -127.3 -26.5Q-126.4 -24.9 -126.2 -22.8Q-126 -20.8 -126.3 -18.7Q-124.3 -20.3 -121.8 -22Q-119.4 -23.7 -116.6 -25Q-113.8 -26.3 -110.9 -27Q-107.9 -27.8 -104.9 -27.6Q-101.4 -27.4 -99.5 -25.8Q-97.5 -24.3 -96.7 -22Q-95.9 -19.6 -96.2 -17Q-96.4 -14.3 -97.1 -11.8L-101.2 0.4Q-102.5 5 -98.3 5.2Q-95 5.4 -91.2 3.2Q-87.3 1.1 -83.7 -2Q-80.1 -5.2 -76.9 -8.5Q-73.8 -11.8 -71.6 -13.8Q-70.9 -14.5 -70 -14.6Q-69.2 -14.7 -68.6 -14.3Q-68 -14 -67.9 -13.3Q-67.8 -12.5 -68.6 -11.4Q-71.1 -8.1 -74.7 -4.1Q-78.4 0 -82.8 3.5Q-87.2 6.9 -92.2 9.2Q-97.2 11.3 -102.7 10.9Q-104.5 10.8 -106.3 10.3Q-108 9.9 -109.5 9Q-111.1 8.1 -112 6.7Q-113 5.4 -113 3.5ZM-50.9 -45.3Q-51.2 -44.3 -52.3 -43.4Q-53.4 -42.5 -54.7 -42Q-56.1 -41.5 -57.5 -41.4Q-58.9 -41.3 -59.9 -41.9Q-62.6 -43.5 -62.8 -45.2Q-63 -46.9 -61.8 -48.5Q-60.5 -50 -58.6 -51Q-56.7 -52 -55.2 -52Q-53.8 -52.1 -52.8 -51.4Q-51.8 -50.7 -51.2 -49.7Q-50.7 -48.6 -50.6 -47.4Q-50.5 -46.2 -50.9 -45.3ZM-68.2 -26Q-67.6 -26.6 -65.8 -27Q-64 -27.3 -62 -27.5Q-60.1 -27.7 -58.4 -27.6Q-56.8 -27.6 -56.6 -27.5Q-56.4 -27.4 -57.1 -25.6Q-57.9 -23.7 -59 -21.2Q-60.1 -18.7 -61.3 -16.1Q-62.5 -13.5 -63.1 -11.8Q-63.7 -10.1 -64.5 -8Q-65.4 -5.9 -66 -3.9Q-66.7 -1.9 -66.9 -0.1Q-67.1 1.7 -66.4 2.6Q-65.7 3.7 -64.9 4.2Q-64.2 4.6 -63.2 4.6Q-60.6 4.7 -56.7 2.9Q-52.8 1.1 -48.8 -1.3Q-44.8 -3.6 -41.3 -6Q-37.9 -8.4 -36.3 -9.9Q-35.3 -10.6 -34.2 -10.7Q-33.1 -10.7 -32.3 -10.2Q-31.6 -9.7 -31.5 -8.8Q-31.4 -8 -32.3 -7Q-34.3 -4.8 -38.2 -1.9Q-42.2 1 -46.6 3.7Q-51.1 6.5 -55.4 8.4Q-59.7 10.5 -62.4 10.5Q-64.6 10.5 -66.8 9.9Q-69 9.2 -70.8 8.2Q-72.6 7.1 -73.8 5.6Q-75 4.2 -75.2 2.6Q-75.6 0.3 -75.4 -3.8Q-75.1 -7.9 -74.2 -12.1Q-73.3 -16.4 -71.8 -20.3Q-70.3 -24.1 -68.2 -26ZM-1.5 8.1Q-2.9 7.1 -3.6 6Q-4.2 5 -4.5 4Q-4.8 3 -4.5 2Q-4 0.7 -3 -0.4Q-2.2 -1.4 -0.6 -2.5Q0.9 -3.6 3.5 -4.6Q5.1 -7.7 6.4 -11.1Q7.6 -14.6 8.6 -17.5Q9.7 -20.8 10.5 -24.1Q13.5 -32.6 13.5 -37.7Q13.4 -42.8 13 -44.3Q12.8 -45 12.7 -45.6Q12.4 -46.1 12.2 -46.8Q12 -47.5 11.7 -48.1Q13.1 -48.9 14.2 -49.4Q15.3 -50 16.1 -50.3Q17 -50.8 17.8 -51Q20.8 -52.1 23.4 -52.7Q26.1 -53.4 26.4 -52.7Q26.5 -52.3 26.7 -51.1Q27 -49.9 27 -48.1Q27.1 -46.4 26.8 -44Q26.5 -41.7 25.5 -39Q24.6 -36.7 23.2 -32.4Q21.9 -28.8 19.7 -22.8Q17.5 -16.8 14 -7.5Q17.9 -9.2 22.5 -11Q27.2 -13 32.1 -14.8Q36.9 -16.7 41.8 -18.2Q46.7 -19.6 50.9 -20.2Q51.7 -20.3 52 -19.9Q52.4 -19.4 52 -18.8Q51.7 -18.2 50.6 -17.5Q49.6 -16.8 47.5 -16.3Q44.9 -15.5 41.7 -14.5Q38.6 -13.5 35.3 -12.2Q32 -10.9 28.8 -9.5Q25.5 -8 22.7 -6.5Q20.5 -5.4 18.3 -4.4Q16.5 -3.6 14.5 -2.6Q12.5 -1.7 11.2 -1.1L8.4 6.2Q16.1 9 20.3 12.3Q24.5 15.4 26.5 18.3Q28.8 21.7 29.2 25.4Q29.3 29.5 27.7 34.2Q26.2 38.8 23.5 43.3Q20.8 47.8 17.2 51.8Q13.6 55.8 9.6 58.7Q5.5 61.3 1.3 62.7Q-2.9 63.8 -6.7 63.2Q-9.4 62.7 -11.3 61.4Q-13.1 60 -14.1 58.2Q-15.1 56.4 -15.3 54.3Q-15.5 52.3 -14.9 50.4Q-14.4 48.5 -12.9 43.3Q-11.6 39 -8.8 30.7Q-6.1 22.3 -1.5 8.1ZM6.4 12.4Q4.7 17.3 3.4 21.3Q2.2 25.3 1.4 28.4Q0.3 31.9 -0.3 34.7Q-1.3 38.3 -2.5 41.7Q-3.6 45.2 -4.2 47.9Q-4.8 50.7 -4.7 52.4Q-4.5 54.1 -2.9 54.2Q0.9 54.5 4.9 52.1Q8.9 49.5 12.2 45.6Q15.5 41.5 17.6 37Q19.7 32.4 19.6 28.9Q19.5 25.1 17.6 21.6Q16.4 19.9 14.8 18.3Q13.3 16.9 11.2 15.3Q9.1 13.7 6.4 12.4ZM105.9 -9.9Q104.2 -8.2 101.4 -5.7Q98.6 -3.2 95.6 -0.8Q92.7 1.6 89.8 3.6Q86.9 5.6 85 6.3Q83.7 6.8 82 7Q80.4 7.3 78.6 7.3Q76.8 7.3 75.3 7.1Q73.7 6.8 72.5 6.3Q71.3 5.6 70.5 4.4Q69.8 3.4 69.2 1.8Q68.5 0.1 68.6 -2.4Q65.6 1.4 61.9 3.7Q58.1 6.1 54.8 7.6Q50.9 9.3 47 10.3Q45.2 10.8 43 10.4Q40.9 10 39.4 8.5Q38 7 37.5 4Q37 1.1 38.3 -3.5Q39.9 -9.7 43.8 -15.4Q47.6 -20.9 52.2 -25.1Q56.8 -29 61.3 -31.1Q65.8 -33 68.8 -32.8Q72.3 -32.3 74.6 -31.2Q76.4 -30.2 77.1 -28.4Q77.7 -26.5 75.1 -23.7Q76.9 -23.9 78.1 -23.9Q79.4 -23.9 80 -23.9Q80.8 -23.8 81.1 -23.7Q81.2 -23.5 81.2 -22.9Q81.2 -22.3 80.9 -20.8Q80.5 -19.3 79.9 -16.7Q79.2 -14.1 78 -9.9Q77.8 -9.1 77.6 -8.4Q77.4 -7.8 77.2 -7.1Q77.1 -6.4 76.8 -5.5Q76.6 -4.6 76.2 -3.2Q76.1 -2.4 76.2 -1.4Q76.3 -0.5 76.8 0.4Q77.2 1.2 78 1.7Q78.9 2.3 80.5 2.4Q81.8 2.5 83.8 1.5Q85.9 0.5 88.2 -1.1Q90.4 -2.7 92.9 -4.6Q95.4 -6.5 97.5 -8.3Q99.7 -10.1 101.4 -11.5Q103.1 -12.9 103.9 -13.6Q104.9 -14.3 105.9 -14.4Q107 -14.5 107.5 -13.9Q108 -13.3 107.8 -12.3Q107.5 -11.2 105.9 -9.9ZM67.9 -8.3Q68.5 -10.1 69.3 -12.6Q70.1 -15.1 70.7 -17.4Q71.3 -19.7 71.6 -21.2Q71.9 -22.7 71.3 -22.7Q70.7 -22.6 69.9 -22.4Q69.3 -22.2 68.2 -22.1Q67.2 -22 66.1 -21.8Q67.1 -23.3 67.3 -24.3Q67.5 -25.2 67.3 -25.8Q67.2 -26.4 66.8 -26.8Q65.3 -27.6 61.8 -25.2Q58.3 -22.7 53.8 -16.3Q51.9 -13.5 50.8 -10.6Q49.7 -7.6 49.3 -5.1Q49 -2.6 49.3 -0.8Q49.6 1 50.4 1.4Q51.8 2.1 53.7 1.7Q55.5 1.4 57.4 0.4Q59.2 -0.5 61.1 -1.8Q62.9 -3.1 64.4 -4.4Q65.9 -5.7 66.8 -6.8Q67.8 -7.8 67.9 -8.3ZM135.5 -7.9Q132.2 -4.5 128.7 -1.2Q125.2 2.1 122 4.7Q118.7 7.3 116 8.9Q113.2 10.4 111.5 10.4Q107.5 10.3 104.9 7.5Q102.3 4.7 100.8 0.7Q99.3 -3.4 98.8 -7.9Q98.3 -12.4 98.6 -15.9Q99 -19.4 99.6 -21.4Q100.2 -23.5 101.1 -24.6Q102.1 -25.7 103.4 -26.1Q104.8 -26.6 106.8 -26.8Q107.7 -26.9 108.9 -26.9Q110.1 -27 111.1 -26.8Q112 -26.6 112.6 -26.2Q113.1 -25.7 112.8 -24.8Q112.5 -24 112 -22.5Q111.4 -20.9 110.9 -19Q110.3 -17 109.8 -14.9Q109.2 -12.7 109 -10.8Q108.8 -7.4 109.2 -4.8Q109.7 -2.2 110.5 -0.4Q111.4 1.3 112.3 2.3Q113.3 3.2 113.8 3.2Q114.4 3.2 116.2 2Q117.9 0.8 120.1 -1.2Q122.3 -3.2 124.8 -5.8Q127.2 -8.4 129.4 -11.2Q128.5 -12.6 128.6 -14.6Q128.9 -17.6 130.4 -20.1Q131.9 -22.6 133.8 -24.3Q135.8 -26 137.9 -27Q140 -27.9 141.7 -27.9Q145.1 -27.8 146 -26.6Q146.9 -25.4 146.7 -24.2Q146.5 -22.4 144.4 -19.2Q142.4 -16 139.1 -12.2Q139.8 -12 140.6 -11.8Q141.3 -11.7 142.4 -11.7Q146.8 -11.6 150.4 -12.2Q154 -12.7 156.6 -13.4Q159.2 -14.1 161.1 -15Q162.9 -15.8 164.1 -16.3Q164.9 -16.7 165.6 -16.6Q166.4 -16.5 166.9 -16.1Q167.5 -15.8 167.5 -15.2Q167.5 -14.7 166.8 -14.2Q162.2 -11.1 155.5 -9.5Q148.9 -7.5 139.9 -7.6Q139.1 -7.6 138 -7.6Q136.8 -7.7 135.5 -7.9ZM193 1.1Q191.8 4.1 189.7 6.5Q187.6 8.9 184.6 10.3Q181.6 11.6 177.8 12Q174 12.3 169.4 11.5Q164.1 10.6 161 8.7Q157.9 6.9 156.3 4.5Q154.7 2.1 154.3 -0.7Q153.9 -3.4 153.8 -5.8Q153.7 -7.4 154.3 -9.4Q154.8 -11.4 155.8 -13.4Q156.7 -15.4 158.3 -17.4Q159.8 -19.3 162 -20.7Q162.7 -22.1 164.3 -23Q165.9 -23.9 168 -24.2Q170.2 -24.5 172.6 -24.4Q175.1 -24.3 177.4 -23.7Q177.8 -23.7 178.2 -23.5Q178.5 -23.3 178.9 -23.1Q180.6 -22.7 183.2 -21.3Q185.7 -19.9 188.2 -17.8Q190.7 -15.7 192.4 -13Q194.2 -10.2 194.3 -6.8Q194.3 -6.1 194.2 -5.2Q194.1 -4.2 194 -3.5Q197 -3.8 200.2 -4.3Q203.5 -5 206.5 -6Q209.5 -7 212.1 -8.2Q214.6 -9.6 216.2 -10.6Q217.4 -11.5 218.3 -11.6Q219.3 -11.8 219.7 -11.4Q220.1 -11 219.8 -10.2Q219.6 -9.4 218.4 -8.3Q217.8 -7.8 215.2 -6.1Q212.6 -4.5 209 -2.8Q205.4 -1.3 201.2 -0.1Q196.9 1 193 1.1ZM170.5 -17Q170.2 -16.3 170.2 -15.4Q170.3 -14 170.6 -12.5Q170.9 -10.9 172 -9.5Q173.1 -8 175.4 -6.7Q177.7 -5.4 181.7 -4.5Q182.4 -4.3 183 -4.2Q183.7 -4.1 184.3 -4Q184.7 -5.1 185 -5.9Q185.3 -6.7 185.2 -7.4Q185.4 -9 185.1 -10.8Q184.8 -12.6 184 -14.2Q183.3 -15.8 182.1 -17Q181 -18.2 179.4 -18.5Q176.9 -19.1 174.7 -18.7Q172.5 -18.3 170.5 -17ZM162.7 -3Q162.8 -1.5 163.1 0.1Q163.4 1.7 164.2 3Q165 4.2 166.4 5.2Q167.7 6.1 169.8 6.5Q172.1 6.9 174.1 6.6Q176 6.3 177.5 5.4Q179 4.6 180.2 3.4Q181.4 2.1 182.3 0.7Q181.4 0.5 180.5 0.4Q179.7 0.3 178.6 0Q173.7 -1.1 170 -3.7Q166.4 -6.3 164.3 -9.7Q163.6 -8 163.1 -6.3Q162.7 -4.6 162.7 -3ZM202.5 16Q201.6 16.8 200.5 17Q199.4 17.1 198.5 16.7Q197.7 16.4 197.4 15.6Q197.1 14.9 197.9 14Q198.2 13.5 199.5 11.9Q200.9 10.3 202.7 8Q204.5 5.7 206.6 2.9Q208.7 0.1 210.6 -2.5Q212.6 -5.1 214.2 -7.3Q215.8 -9.4 216.5 -10.4Q215.1 -11.2 214.6 -11.6Q214 -12 213.7 -13.3Q213.4 -14.4 214.4 -16.2Q215.4 -18.1 217 -19.8Q218.7 -21.6 220.7 -23Q222.7 -24.5 224.7 -24.8Q228.4 -25.4 229.9 -24.1Q231.5 -22.8 231.8 -21.2Q232.1 -20.1 231.6 -18.3Q231.1 -16.5 229.8 -14.8Q230.2 -14.7 230.8 -14.6Q231.5 -14.5 232.9 -14.8Q235 -15.3 235.8 -15.6Q236.7 -16 238.5 -16.5Q240.7 -17 242.2 -16.7Q243.6 -16.3 244.6 -15.4Q245.5 -14.6 246 -13.4Q246.5 -12.3 246.7 -11.3Q247.2 -9.2 245.2 -6.3Q243.1 -3.4 240.2 0.2Q238.5 2.4 236.7 5Q235 7.5 235.3 9.2Q235.6 10.3 236.3 10.9Q236.9 11.4 239.9 10.7Q242.1 10.1 244.8 8.4Q247.4 6.6 250.2 4.2Q252.9 1.8 255.6 -0.9Q258.3 -3.6 260.5 -6.1Q262.8 -8.5 264.4 -10.4Q266 -12.3 266.7 -13.1Q267.4 -13.9 268.4 -14.3Q269.4 -14.7 270.2 -14.5Q271 -14.4 271.2 -13.6Q271.5 -12.8 270.3 -11.4Q269.6 -10.4 267.8 -8.2Q265.9 -5.9 263.3 -3.1Q260.7 -0.2 257.5 3Q254.4 6.2 250.9 9.1Q247.3 12.1 243.8 14.3Q240.3 16.5 237 17.3Q233.6 18 231.4 17.6Q229.1 17.1 227.7 16.1Q226.3 15 225.7 13.6Q225 12.1 225.1 10.8Q225.2 9.7 225.9 8.5Q226.6 7.2 227.5 5.8Q228.4 4.4 229.5 2.9Q230.6 1.4 231.4 0.1Q233.6 -2.9 234.9 -5Q236.2 -7.1 236.1 -8.3Q236.1 -9.1 235.6 -9.6Q235 -10.1 233.9 -9.8Q233.1 -9.7 232.8 -9.6Q232.4 -9.4 232.1 -9.4Q231.8 -9.3 231.2 -9.1Q230.6 -9 229.4 -8.8Q227.7 -8.5 226.6 -8.6Q225.4 -8.8 224.3 -8.8Q223.8 -8.1 222.1 -5.9Q220.3 -3.8 218 -0.9Q215.7 1.9 213.1 4.9Q210.5 7.7 208.2 10.2Q206 12.5 204.4 14.1Q202.9 15.7 202.5 16Z"];
  const visionColors = {plaque:"#287e83", light:"#f1e7fa", middle:"#d8c2ec", end:"#c1a7df", outline:"#9c7eb9", depth:"#9478ab"};
  const yearPositions = [[-34,-49,-7],[27,-43,6],[-27,40,5],[34,50,-5]];
  function visionArtwork() {
    const rays = visionRays().map(r => '<polygon points="' + r.points.map(p=>p.map(n=>n.toFixed(1)).join(",")).join(" ") + '" fill="' + r.color + '" opacity="' + r.opacity + '"/>').join("");
    const year = String(visionYear()).padStart(4,"0");
    const yearText = (value, i) => {
      const [x,y,angle] = yearPositions[i];
      return '<g transform="translate(' + x + ' ' + y + ') rotate(' + angle + ')">' +
        '<text x="4" y="5" fill="' + visionColors.depth + '" stroke="' + visionColors.depth + '" stroke-width="7">' + value + '</text>' +
        '<text x="0" y="0" fill="url(#nuVisionYear)" stroke="' + visionColors.outline + '" stroke-width="5" paint-order="stroke fill">' + value + '</text></g>';
    };
    return '<svg class="nu-vision-art" viewBox="0 0 900 1600" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Todo funciona a mi favor, 11:11, ' + year + ', 444">' +
      '<defs><linearGradient id="nuVisionYear" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f1e7fa"/><stop offset=".52" stop-color="#d8c2ec"/><stop offset="1" stop-color="#c1a7df"/></linearGradient></defs>' + rays +
      '<g transform="translate(555 435) rotate(18)"><rect x="-118" y="-54" width="236" height="108" fill="' + visionColors.plaque + '"/><text x="0" y="3" font-family="Georgia, serif" font-size="84" fill="#fff" text-anchor="middle" dominant-baseline="central">11:11</text></g>' +
      '<g transform="translate(450 790) rotate(-15)">' +
      visionLettering.map((d,i) => '<path transform="translate(' + (i ? 36 : 0) + ' ' + (i ? 48 : -38) + ')" d="' + d + '" style="fill:#fff;stroke:#fff;stroke-width:1;stroke-linejoin:round"/>').join("") + '</g>' +
      '<g transform="translate(625 1220) rotate(8)" font-family="NuVisionRound, sans-serif" font-weight="700" font-size="103" text-anchor="middle" dominant-baseline="central" stroke-linejoin="round">' + Array.from(year,yearText).join("") + '</g>' +
      '<g transform="translate(290 1465) rotate(24)"><text x="0" y="0" font-family="Georgia, serif" font-style="italic" font-size="96" text-anchor="middle" dominant-baseline="central" fill="#fff" stroke="#263b3b" stroke-opacity=".4" stroke-width="2" paint-order="stroke fill">444</text></g></svg>';
  }
  function drawVisionArt(ctx,w,h) {
    ctx.save(); ctx.scale(w/900,h/1600);
    for (const ray of visionRays()) {
      ctx.beginPath(); ray.points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      ctx.closePath(); ctx.fillStyle=ray.color; ctx.globalAlpha=ray.opacity; ctx.fill();
    }
    ctx.globalAlpha=1; ctx.textAlign="center"; ctx.textBaseline="middle";
    const group = (x,y,angle,fn) => { ctx.save(); ctx.translate(x,y); ctx.rotate(angle*Math.PI/180); fn(); ctx.restore(); };
    group(555,435,18,() => {
      ctx.fillStyle=visionColors.plaque; ctx.fillRect(-118,-54,236,108);
      ctx.fillStyle="#fff"; ctx.font="84px Georgia, serif"; ctx.fillText("11:11",0,3);
    });
    group(450,790,-15,() => {
      ctx.fillStyle="#fff"; ctx.strokeStyle="#fff"; ctx.lineWidth=1; ctx.lineJoin="round";
      visionLettering.forEach((d,i) => {
        ctx.save(); ctx.translate(i ? 36 : 0,i ? 48 : -38);
        const path=new Path2D(d); ctx.fill(path); ctx.stroke(path); ctx.restore();
      });
    });
    group(625,1220,8,() => {
      ctx.font="700 103px NuVisionRound, sans-serif"; ctx.lineJoin="round";
      const year=String(visionYear()).padStart(4,"0");
      const gradient=ctx.createLinearGradient(-50,-100,50,100);
      gradient.addColorStop(0,visionColors.light); gradient.addColorStop(.52,visionColors.middle); gradient.addColorStop(1,visionColors.end);
      Array.from(year).forEach((digit,i) => {
        const [x,y,angle]=yearPositions[i];
        group(x,y,angle,() => {
          ctx.lineWidth=7; ctx.strokeStyle=visionColors.depth; ctx.fillStyle=visionColors.depth;
          ctx.strokeText(digit,4,5); ctx.fillText(digit,4,5);
          ctx.lineWidth=5; ctx.strokeStyle=visionColors.outline; ctx.strokeText(digit,0,0);
          ctx.fillStyle=gradient; ctx.fillText(digit,0,0);
        });
      });
    });
    group(290,1465,24,() => {
      ctx.font="italic 96px Georgia, serif"; ctx.fillStyle="#fff";
      ctx.strokeStyle="rgba(38,59,59,.4)"; ctx.lineWidth=2;
      ctx.strokeText("444",0,0); ctx.fillText("444",0,0);
    });
    ctx.restore();
  }
  async function loadVisionFonts() {
    if (!root.document?.fonts) return;
    await Promise.all([
      root.document.fonts.load("700 103px NuVisionRound","0123456789")
    ]);
  }
  function drawWallpaper(canvas, images, options) {
    const {width:w,height:h} = options.size || wallpaperSize();
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0,0,w,h);
    const gap = options.template === "vision" ? 0 : Math.round(w * .009);
    templateWallLayout(options.template,w,h,gap).forEach(cell => {
      const image = images[Number(cell.id.slice(1))];
      if (image) drawTile(ctx,image,cell.x,cell.y,cell.w,cell.h,0,"fill");
      else { ctx.fillStyle = "#e6eaed"; ctx.fillRect(cell.x,cell.y,cell.w,cell.h); }
    });
    drawVisionArt(ctx,w,h);
    const title = String(options.title || "").trim();
    if (title) {
      const pad = Math.round(w * .035);
      ctx.fillStyle = "#142336d9"; ctx.fillRect(0,h-pad*3,w,pad*3);
      ctx.fillStyle = "#ffffff"; ctx.font = "600 " + Math.round(pad*1.1) + "px system-ui, sans-serif";
      ctx.textBaseline = "middle"; ctx.fillText(title,pad,h-pad*1.5,w-pad*2);
    }
  }

  function draw(canvas, images, options) {
    const portrait = options.orientation !== "landscape";
    const w = portrait ? 1440 : 2560, h = portrait ? 2560 : 1440;
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = options.theme === "dark" ? "#243447" : "#ffffff";
    ctx.fillRect(0, 0, w, h);
    const gap = Math.round(Math.min(w, h) * 0.006);
    const title = String(options.title || "").trim();
    const cells = wallLayout(images.length, w, h, gap, options.layout);
    cells.forEach((cell, i) => drawTile(ctx, images[i], cell.x, cell.y, cell.w, cell.h, 0, options.fit));
    if (options.showTitle && title) {
      const pad = Math.round(Math.min(w, h) * .035);
      ctx.fillStyle = "#142336b8"; ctx.fillRect(0, h - pad * 3, w, pad * 3);
      ctx.fillStyle = "#ffffff"; ctx.font = "600 " + Math.round(pad * 1.1) + "px system-ui, sans-serif";
      ctx.textBaseline = "middle"; ctx.fillText(title, pad, h - pad * 1.5, w - pad * 2);
    }
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = filename; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  // Distribute the board into three narrow columns without stretching photos.
  function mosaicColumns(items) {
    if (!Array.isArray(items) || !items.length) return [];
    const count = Math.min(3, items.length);
    const columns = Array.from({ length: count }, () => []);
    const heights = Array(count).fill(0);
    const photoRatios = [1.12, 1.65, 1.08, 1.4, 1.82, 1.15, 1.35];
    items.forEach((item, index) => {
      const ratio = item.photo ? photoRatios[index % photoRatios.length]
        : Math.min(1.85, Math.max(1.12, 0.95 + String(item.text || "").length / 65));
      const column = heights.indexOf(Math.min(...heights));
      columns[column].push({ index, ratio });
      heights[column] += ratio + 0.035;
    });
    return columns;
  }

  let galleryUrls = [];
  function clearGallery() {
    galleryUrls.forEach(url => URL.revokeObjectURL(url));
    galleryUrls = [];
  }
  function openSaved(wall) {
    if (document.getElementById("nuDreamSavedPreview")?.open) return;
    const dialog = document.createElement("dialog");
    dialog.id = "nuDreamSavedPreview"; dialog.className = "nu-dream-wall";
    dialog.setAttribute("aria-label", "Ver fondo guardado");
    const url = URL.createObjectURL(wall.blob);
    const head = document.createElement("div"); head.className = "nu-dream-wall-head";
    const title = document.createElement("h2"); title.textContent = wall.title || "Mi fondo";
    const close = document.createElement("button"); close.type = "button"; actionIcon(close, "close", "Cerrar");
    close.addEventListener("click", () => dialog.close());
    head.append(title, close);
    const preview = document.createElement("img"); preview.className = "nu-dream-saved-full";
    preview.src = url; preview.alt = wall.title || "Fondo guardado";
    const actions = document.createElement("div"); actions.className = "nu-dream-wall-actions";
    const download = document.createElement("button"); download.type = "button";
    download.addEventListener("click", () => downloadBlob(wall.blob, "mapa-de-suenos-" + (wall.orientation === "landscape" ? "horizontal" : "vertical") + ".jpg"));
    actions.append(labelledAction(download, "download", "Descargar imagen")); dialog.append(head, preview, actions); document.body.append(dialog);
    dialog.addEventListener("close", () => { URL.revokeObjectURL(url); dialog.remove(); }, { once: true });
    dialog.showModal();
  }
  function mountSaved(container, wallpapers, onDelete) {
    if (!container) return;
    clearGallery(); container.replaceChildren();
    const heading = document.createElement("h3"); heading.textContent = "Mis fondos guardados";
    container.append(heading);
    if (!wallpapers.length) {
      const empty = document.createElement("p"); empty.textContent = "Todavía no guardaste ningún fondo.";
      container.append(empty); return;
    }
    const grid = document.createElement("div"); grid.className = "nu-dream-saved-grid";
    wallpapers.forEach(wall => {
      const card = document.createElement("article"); card.className = "nu-dream-saved-card";
      const view = document.createElement("button"); view.type = "button"; view.className = "nu-dream-saved-view";
      const image = document.createElement("img"), url = URL.createObjectURL(wall.blob);
      galleryUrls.push(url); image.src = url; image.alt = "";
      const label = document.createElement("span"); label.textContent = wall.title || "Mi fondo";
      view.setAttribute("aria-label", "Ver " + label.textContent); view.append(image); view.addEventListener("click", () => openSaved(wall));
      const remove = document.createElement("button"); remove.type = "button";
      remove.addEventListener("click", () => onDelete(wall.id));
      card.append(view, label, labelledAction(remove, "delete", "Eliminar")); grid.append(card);
    });
    container.append(grid);
  }

  function open(items, { template = "vision", onSave = null } = {}) {
    // The caller passes the actual six board positions, including empty/blocked slots.
    if (!items.some(item => item?.photo && !item.credit)) return;
    const old = document.getElementById("nuDreamWallpaper");
    if (old?.open) return;
    old?.remove();
    const dialog = document.createElement("dialog");
    dialog.id = "nuDreamWallpaper";
    dialog.className = "nu-dream-wall";
    dialog.setAttribute("aria-labelledby", "nuDreamWallTitle");
    dialog.innerHTML = '<div class="nu-dream-wall-head"><h2 id="nuDreamWallTitle">Mi fondo de pantalla</h2><button type="button" data-wall="close" aria-label="Cerrar">×</button></div>' +
      '<div class="nu-dream-wall-preview"><canvas aria-label="Vista previa del fondo"></canvas></div>' +
      '<p class="nu-dream-wall-size"></p>' +
      '<details><summary>Agregar una frase (opcional)</summary><label class="nu-dream-wall-label">Tu frase<input maxlength="60" data-wall-title placeholder="Escribí tu frase"></label></details>' +
      '<div class="nu-dream-wall-actions"><div class="nu-wall-labelled-action"><button type="button" data-wall="save" disabled></button><span>Guardar en mi mapa</span></div><div class="nu-wall-labelled-action" hidden><button type="button" data-wall="share"></button><span>Compartir</span></div><div class="nu-wall-labelled-action"><button type="button" data-wall="download" disabled></button><span>Descargar imagen</span></div></div>' +
      '<p class="nu-dream-wall-status" role="status"></p><details><summary>Cómo ponerlo de fondo</summary><p>En iPhone, guardá la imagen y elegila en Ajustes → Fondo de pantalla. En Android, abrila en Fotos y elegí Establecer como fondo. El sistema puede ajustar un poco el recorte.</p></details>';
    document.body.append(dialog);
    const canvas = dialog.querySelector("canvas");
    const status = dialog.querySelector('[role="status"]');
    const download = dialog.querySelector('[data-wall="download"]');
    const share = dialog.querySelector('[data-wall="share"]');
    const saveButton = dialog.querySelector('[data-wall="save"]');
    actionIcon(saveButton, "save", "Guardar en mi mapa");
    actionIcon(share, "share", "Compartir");
    actionIcon(download, "download", "Descargar imagen");
    actionIcon(dialog.querySelector('[data-wall="close"]'), "close", "Cerrar");
    const entries = Array.from({length:templateLayout(template).cells.length}, (_,i) => items[i]?.photo && !items[i].credit ? items[i].photo : null);
    const options = { template:normalizeTemplate(template), size:boardSize(template), title:"" };
    dialog.querySelector(".nu-dream-wall-size").textContent = "Formato vertical · " + options.size.width + " × " + options.size.height + " px";
    const cache = new Map();
    let generation = 0, blob = null, timer = null, closed = false;
    function imageFor(photo) {
      if (!photo) return Promise.resolve(null);
      if (!cache.has(photo)) cache.set(photo, new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error("No se pudo abrir una imagen."));
        image.src = photo;
      }));
      return cache.get(photo);
    }
    function filename() { return "mapa-de-suenos.jpg"; }
    async function render(token) {
      try {
        const [images] = await Promise.all([Promise.all(entries.map(imageFor)), loadVisionFonts()]);
        if (closed || token !== generation) return;
        canvas.hidden = false;
        drawWallpaper(canvas, images, options);
        canvas.toBlob(result => {
          if (closed || token !== generation) return;
          if (!result) { status.textContent = "No se pudo generar la imagen."; return; }
          blob = result; download.disabled = false; saveButton.disabled = !onSave;
          status.textContent = entries.some(photo => !photo) ? "Los espacios sin foto quedan vacíos en el fondo." :
            (onSave ? "Imagen lista para guardar o descargar." : "Imagen lista para descargar.");
          try {
            const file = new File([blob], filename(), { type: "image/jpeg" });
            share.parentElement.hidden = !(navigator.canShare && navigator.canShare({ files: [file] }));
          } catch { share.parentElement.hidden = true; }
        }, "image/jpeg", 0.92);
      } catch {
        if (!closed && token === generation) status.textContent = "No se pudo preparar una imagen. Revisá las fotos.";
      }
    }
    function schedule() {
      const token = ++generation;
      blob = null; download.disabled = true; saveButton.disabled = true; share.parentElement.hidden = true;
      saveButton.nextElementSibling.textContent = "Guardar en mi mapa";
      clearTimeout(timer); timer = setTimeout(() => render(token), 100);
    }
    dialog.querySelector("[data-wall-title]").addEventListener("input",e=>{
      options.title=e.target.value; schedule();
    });
    dialog.addEventListener("click", async e => {
      if (e.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
        return;
      }
      const action = e.target.closest("[data-wall]")?.dataset.wall;
      if (action === "close") dialog.close();
      if (action === "save" && blob && onSave && !saveButton.disabled) {
        const currentBlob = blob, token = generation;
        saveButton.disabled = true;
        try {
          await onSave({ blob: currentBlob, title: options.title.trim() || "Mi fondo", orientation: "portrait" });
          if (!closed && token === generation) {
            saveButton.nextElementSibling.textContent = "Guardado"; status.textContent = "Fondo guardado en Mis fondos guardados.";
          }
        } catch {
          if (!closed && token === generation) {
            saveButton.disabled = false; status.textContent = "No se pudo guardar en el mapa. Podés descargar la imagen.";
          }
        }
      }
      if (action === "download" && blob) {
        downloadBlob(blob, filename());
        status.textContent = "Descarga iniciada.";
      }
      if (action === "share" && blob) {
        try { await navigator.share({ files: [new File([blob], filename(), { type: "image/jpeg" })] }); }
        catch (error) { if (error.name !== "AbortError") status.textContent = "No se pudo compartir. Podés descargar la imagen."; }
      }
    });
    dialog.addEventListener("close", () => {
      closed = true; clearTimeout(timer); dialog.remove();
      document.querySelector('[data-v15="dreamwall"]')?.focus({ preventScroll: true });
    }, { once: true });
    dialog.showModal(); schedule();
  }

  return { visionArtwork, boardSize, load, save, loadWallpapers, saveWallpapers, readImage, layout, wallLayout, draw, open, mountSaved, clearGallery, mosaicColumns, templateLayout, templateWallLayout, wallpaperItems, wallpaperSize, drawWallpaper, assignSlots, normalizeTemplate, isTemplate, saveBoardSettings, loadBoardSettings };
});
