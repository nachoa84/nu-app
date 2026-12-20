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
  const templateRows = {
    mosaic: [
      "p0 p1 q0", "p0 p1 q0", "p2 p1 p3", "p2 q1 p3",
      "p2 q1 p3", "p4 p5 q2", "p4 p5 q2", "p4 p5 q2"
    ],
    focus: [
      "p0 p0 p0", "p0 p0 p0", "p0 p0 p0", "p0 p0 p0", "p0 p0 p0",
      "q0 q0 q0", "q0 q0 q0", "p1 p2 p3", "p1 p2 p3", "p1 p2 p3",
      "q1 p4 p5", "q1 p4 p5", "q1 p4 p5", "q2 q2 q2", "q2 q2 q2"
    ],
    pairs: [
      "p0 p1", "p0 p1", "p0 p1", "q0 p2", "q0 p2", "q0 p2",
      "p3 q1", "p3 q1", "p3 q1", "p4 p5", "p4 p5", "p4 p5", "q2 q2", "q2 q2"
    ]
  };
  const dreamSlots = ["p0","p1","p2","p3","p4","p5","q0","q1","q2"];
  function isDreamSlot(slot) { return dreamSlots.includes(slot); }
  function isTemplate(id) { return Object.hasOwn(templateRows, id); }
  function templateLayout(id) {
    const rows = (isTemplate(id) ? templateRows[id] : templateRows.mosaic).map(row => row.split(" "));
    const bounds = new Map();
    rows.forEach((row, y) => row.forEach((slot, x) => {
      const b = bounds.get(slot) || { id: slot, row: y, col: x, rows: 0, cols: 0 };
      b.rows = Math.max(b.rows, y - b.row + 1);
      b.cols = Math.max(b.cols, x - b.col + 1);
      bounds.set(slot, b);
    }));
    return { columns: rows[0].length, rows: rows.length, cells: [...bounds.values()] };
  }
  // Preserve assigned positions when importing older maps or changing templates.
  function assignSlots(items) {
    const used = new Set(), result = Array(items.length).fill(null);
    const matches = (item, slot) => isDreamSlot(slot) && slot[0] === (item.photo ? "p" : "q");
    items.forEach((item, i) => {
      if (matches(item, item.slot) && !used.has(item.slot)) {
        result[i] = item.slot; used.add(item.slot);
      }
    });
    items.forEach((item, i) => {
      if (result[i] !== null) return;
      const slot = dreamSlots.find(s => matches(item, s) && !used.has(s));
      result[i] = slot || "extra";
      if (slot) used.add(slot);
    });
    return result;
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

  function open(items, { onSave = null } = {}) {
    if (!items.length) return;
    const old = document.getElementById("nuDreamWallpaper");
    if (old?.open) return;
    old?.remove();
    const dialog = document.createElement("dialog");
    dialog.id = "nuDreamWallpaper";
    dialog.className = "nu-dream-wall";
    dialog.setAttribute("aria-labelledby", "nuDreamWallTitle");
    dialog.innerHTML = '<div class="nu-dream-wall-head"><div><small>Mapa de sueños</small><h2 id="nuDreamWallTitle">Mi fondo de pantalla</h2></div><button type="button" data-wall="close" aria-label="Cerrar">×</button></div>' +
      '<div class="nu-dream-wall-preview"><canvas aria-label="Vista previa del fondo"></canvas></div>' +
      '<div class="nu-dream-layout-label">Diseño</div><div class="nu-dream-layout-options" data-wall-layout-options></div>' +
      '<div class="nu-dream-wall-options"><label>Formato<select data-wall-input="orientation"><option value="portrait">Vertical · celular</option><option value="landscape">Horizontal · computadora</option></select></label></div>' +
      '<details class="nu-dream-wall-list"><summary>Elegir y ordenar imágenes</summary><div data-wall-list></div></details>' +
      '<details><summary>Ajustes del fondo</summary><div class="nu-dream-wall-options">' +
      '<label>Color de separación<select data-wall-input="theme"><option value="white">Blanco</option><option value="dark">Oscuro</option></select></label>' +
      '<label>Encuadre<select data-wall-input="fit"><option value="fill">Rellenar</option><option value="contain">Imagen completa</option></select></label></div>' +
      '<label class="nu-dream-wall-label">Nombre del fondo<input data-wall-input="title" maxlength="60" value="Mis sueños"></label>' +
      '<label class="nu-dream-show-title"><input type="checkbox" data-wall-input="showTitle"> Mostrar nombre sobre la imagen</label></details>' +
      '<div class="nu-dream-wall-actions"><div class="nu-wall-labelled-action"><button type="button" data-wall="save" disabled></button><span>Guardar en mi mapa</span></div><div class="nu-wall-labelled-action" hidden><button type="button" data-wall="share"></button><span>Compartir</span></div><div class="nu-wall-labelled-action"><button type="button" data-wall="download" disabled></button><span>Descargar imagen</span></div></div>' +
      '<p class="nu-dream-wall-status" role="status"></p><details><summary>Cómo ponerlo de fondo</summary><p>En iPhone, guardá la imagen desde Compartir y elegila en Ajustes → Fondo de pantalla. En Android, abrila en Fotos y elegí Establecer como fondo. En una computadora, abrí la imagen descargada y elegila como fondo del escritorio.</p></details>';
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
    const entries = items.map((item, i) => ({ photo: item.photo, text: item.text, id: i, selected: true }));
    const options = { orientation: "portrait", theme: "white", fit: "fill", title: "Mis sueños", showTitle: false, layout: "mosaic" };
    const cache = new Map();
    let generation = 0, blob = null, timer = null, closed = false;
    function imageFor(entry) {
      if (!cache.has(entry.id)) cache.set(entry.id, new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error("No se pudo abrir una imagen."));
        image.src = entry.photo;
      }));
      return cache.get(entry.id);
    }
    function filename() { return "mapa-de-suenos-" + (options.orientation === "portrait" ? "vertical" : "horizontal") + ".jpg"; }
    function renderLayouts() {
      const holder = dialog.querySelector("[data-wall-layout-options]");
      for (const [style, label] of [["mosaic","Mosaico"],["grid","Cuadrícula"],["feature","Principal"]]) {
        const button = document.createElement("button"); button.type = "button";
        button.dataset.wallLayout = style; button.setAttribute("aria-pressed", String(style === options.layout));
        const mini = document.createElement("span"); mini.className = "nu-dream-layout-mini"; mini.setAttribute("aria-hidden","true");
        for (const cell of wallLayout(6, 60, 90, 1.4, style)) {
          const tile = document.createElement("i");
          Object.assign(tile.style, {left:cell.x/60*100+"%",top:cell.y/90*100+"%",width:cell.w/60*100+"%",height:cell.h/90*100+"%"});
          mini.append(tile);
        }
        button.setAttribute("aria-label", label); button.title = label;
        const text = document.createElement("span"); text.textContent = label;
        button.append(mini);
        button.addEventListener("click", () => {
          options.layout = style;
          holder.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.wallLayout === style)));
          schedule();
        });
        const option = document.createElement("div"); option.append(button, text); holder.append(option);
      }
    }
    function renderList() {
      const list = dialog.querySelector("[data-wall-list]");
      list.replaceChildren();
      entries.forEach((entry, index) => {
        const row = document.createElement("div"); row.className = "nu-dream-wall-row";
        const label = document.createElement("label");
        const checkbox = document.createElement("input"); checkbox.type = "checkbox"; checkbox.checked = entry.selected;
        checkbox.addEventListener("change", () => { entry.selected = checkbox.checked; schedule(); });
        const thumb = document.createElement("img"); thumb.src = entry.photo; thumb.alt = "";
        const name = document.createElement("span"); name.textContent = entry.text?.trim() || "Imagen " + (entry.id + 1);
        label.append(checkbox, thumb, name); row.append(label);
        for (const [delta, glyph, title] of [[-1, "↑", "Subir"], [1, "↓", "Bajar"]]) {
          const button = document.createElement("button"); button.type = "button"; button.textContent = glyph;
          button.setAttribute("aria-label", title + " " + name.textContent);
          button.disabled = index + delta < 0 || index + delta >= entries.length;
          button.addEventListener("click", () => {
            [entries[index], entries[index + delta]] = [entries[index + delta], entries[index]];
            renderList();
            const buttons = dialog.querySelectorAll("[data-wall-list] .nu-dream-wall-row");
            buttons[index + delta]?.querySelectorAll("button")[delta < 0 ? 0 : 1]?.focus();
            schedule();
          });
          row.append(button);
        }
        list.append(row);
      });
    }
    async function render(token) {
      const selected = entries.filter(e => e.selected);
      if (!selected.length) {
        canvas.hidden = true; status.textContent = "Seleccioná al menos una imagen."; return;
      }
      try {
        const images = await Promise.all(selected.map(imageFor));
        if (closed || token !== generation) return;
        canvas.hidden = false;
        canvas.classList.toggle("nu-dream-wall-landscape", options.orientation === "landscape");
        draw(canvas, images, options);
        canvas.toBlob(result => {
          if (closed || token !== generation) return;
          if (!result) { status.textContent = "No se pudo generar la imagen."; return; }
          blob = result; download.disabled = false; saveButton.disabled = !onSave;
          status.textContent = onSave ? "Imagen lista para guardar." : "Guardado en el mapa no disponible en este dispositivo.";
          const file = new File([blob], filename(), { type: "image/jpeg" });
          share.parentElement.hidden = !(navigator.canShare && navigator.canShare({ files: [file] }));
        }, "image/jpeg", 0.92);
      } catch {
        if (!closed && token === generation) status.textContent = "No se pudo preparar una imagen. Revisá las fotos seleccionadas.";
      }
    }
    function schedule() {
      const token = ++generation;
      blob = null; download.disabled = true; saveButton.disabled = true; share.parentElement.hidden = true;
      actionIcon(saveButton, "save", "Guardar en mi mapa");
      saveButton.nextElementSibling.textContent = "Guardar en mi mapa";
      clearTimeout(timer); timer = setTimeout(() => render(token), 100);
    }
    dialog.addEventListener("input", e => {
      const key = e.target.dataset.wallInput;
      if (key && Object.hasOwn(options, key)) { options[key] = e.target.type === "checkbox" ? e.target.checked : e.target.value; schedule(); }
    });
    dialog.addEventListener("change", e => {
      const key = e.target.dataset.wallInput;
      const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
      if (key && Object.hasOwn(options, key) && options[key] !== value) {
        options[key] = value; schedule();
      }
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
          await onSave({ blob: currentBlob, title: options.title.trim() || "Mi fondo", orientation: options.orientation });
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
    renderLayouts(); renderList(); dialog.showModal(); schedule();
  }

  return { load, save, loadWallpapers, saveWallpapers, readImage, layout, wallLayout, draw, open, mountSaved, clearGallery, mosaicColumns, templateLayout, assignSlots, isTemplate, saveBoardSettings, loadBoardSettings };
});
