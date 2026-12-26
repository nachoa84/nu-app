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
    const colors = ["#69c9bd","#e6c681","#fff1d1"];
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
  const visionColors = {plaque:"#287e83", light:"#dce4ff", middle:"#a3b3ff", end:"#7689e8", outline:"#5363b2", depth:"#394581"};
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
      '<defs><linearGradient id="nuVisionYear" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#dce4ff"/><stop offset=".52" stop-color="#a3b3ff"/><stop offset="1" stop-color="#7689e8"/></linearGradient></defs>' + rays +
      '<g transform="translate(555 435) rotate(18)"><rect x="-118" y="-54" width="236" height="108" fill="' + visionColors.plaque + '"/><text x="0" y="3" font-family="Georgia, serif" font-size="84" fill="#fff" text-anchor="middle" dominant-baseline="central">11:11</text></g>' +
      '<g transform="translate(450 790) rotate(-12)" font-family="NuVisionScript, cursive" font-weight="400" font-size="116" text-anchor="middle" dominant-baseline="central" fill="#fff" stroke="#263b3b" stroke-opacity=".36" stroke-width="2" paint-order="stroke fill">' +
      '<text x="0" y="-31" textLength="665" lengthAdjust="spacingAndGlyphs">Todo funciona</text><text x="0" y="66" textLength="485" lengthAdjust="spacingAndGlyphs">a mi favor</text></g>' +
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
    group(450,790,-12,() => {
      ctx.font="400 116px NuVisionScript, cursive"; ctx.fillStyle="#fff";
      ctx.strokeStyle="rgba(38,59,59,.36)"; ctx.lineWidth=2;
      for (const [text,y,width] of [["Todo funciona",-31,665],["a mi favor",66,485]]) {
        const measured=ctx.measureText(text).width || width;
        ctx.save(); ctx.scale(width/measured,1); ctx.strokeText(text,0,y); ctx.fillText(text,0,y); ctx.restore();
      }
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
      root.document.fonts.load("400 116px NuVisionScript","Todo funciona a mi favor"),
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
