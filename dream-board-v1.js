/* Local dream images and wallpaper export. Images never leave the device. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.NuDreamBoard = api;
})(typeof window !== "undefined" ? window : globalThis, function (root) {
  "use strict";

  const DB_NAME = "nu-app-dream-map-v1";
  const STORE = "maps";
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

  async function load(id) {
    // A user can switch accounts and return while a previous write is pending.
    if (writes.has(id)) await writes.get(id).catch(() => {});
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const request = tx.objectStore(STORE).get(id);
      tx.oncomplete = () => resolve(Array.isArray(request.result) ? request.result : []);
      tx.onerror = tx.onabort = () => reject(tx.error || new Error("Read failed"));
    });
  }

  function save(id, dreams) {
    // Snapshot before queuing so subsequent edits cannot change this write.
    const snapshot = dreams.map(d => ({ text: String(d.text || ""), photo: String(d.photo || "") }));
    const previous = writes.get(id) || Promise.resolve();
    const next = previous.catch(() => {}).then(async () => {
      const db = await openDatabase();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).put(snapshot, id);
        tx.oncomplete = () => resolve(true);
        tx.onerror = tx.onabort = () => reject(tx.error || new Error("Write failed"));
      });
    });
    writes.set(id, next);
    next.finally(() => { if (writes.get(id) === next) writes.delete(id); }).catch(() => {});
    return next;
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

  function drawTile(ctx, image, x, y, w, h, radius, fit) {
    ctx.save();
    ctx.beginPath();
    const r = Math.min(radius, w / 2, h / 2);
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else {
      ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
    }
    ctx.clip();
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
    const light = options.theme === "sand";
    const gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, light ? "#f4e8d6" : "#182d42");
    gradient.addColorStop(1, light ? "#d4bca4" : "#35465b");
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, w, h);
    const margin = Math.round(w * 0.035), gap = Math.round(w * 0.012);
    // Leave space for the clock and icons on a phone's lock screen.
    const top = portrait ? Math.round(h * 0.15) : Math.round(h * 0.045);
    const bottom = Math.round(h * 0.045);
    const title = String(options.title || "").trim();
    const titleSpace = title ? Math.round(w * 0.095) : 0;
    if (title) {
      ctx.fillStyle = light ? "#49382e" : "#f8f4ed";
      ctx.font = "600 " + Math.round(w * 0.047) + "px system-ui, sans-serif";
      ctx.textBaseline = "middle";
      ctx.fillText(title, margin, top + titleSpace / 2, w - margin * 2);
    }
    const cells = layout(images.length, w - margin * 2, h - top - titleSpace - bottom, gap);
    cells.forEach((cell, i) => drawTile(ctx, images[i], margin + cell.x,
      top + titleSpace + cell.y, cell.w, cell.h, Math.round(w * 0.014), options.fit));
  }

  function open(items) {
    if (!items.length) return;
    const old = document.getElementById("nuDreamWallpaper");
    if (old?.open) return;
    old?.remove();
    const dialog = document.createElement("dialog");
    dialog.id = "nuDreamWallpaper";
    dialog.className = "nu-dream-wall";
    dialog.setAttribute("aria-labelledby", "nuDreamWallTitle");
    dialog.innerHTML = '<div class="nu-dream-wall-head"><div><small>Mapa de sueños</small><h2 id="nuDreamWallTitle">Mi fondo de pantalla</h2></div><button type="button" data-wall="close" aria-label="Cerrar">×</button></div>' +
      '<p>Elegí tus imágenes y revisá cómo queda el collage.</p>' +
      '<div class="nu-dream-wall-options"><label>Formato<select data-wall-input="orientation"><option value="portrait">Vertical · celular</option><option value="landscape">Horizontal · computadora</option></select></label>' +
      '<label>Color de fondo<select data-wall-input="theme"><option value="night">Azul</option><option value="sand">Arena</option></select></label>' +
      '<label>Encuadre<select data-wall-input="fit"><option value="fill">Rellenar</option><option value="contain">Imagen completa</option></select></label></div>' +
      '<label class="nu-dream-wall-label">Título opcional<input data-wall-input="title" maxlength="60" value="Mis sueños"></label>' +
      '<div class="nu-dream-wall-preview"><canvas aria-label="Vista previa del fondo"></canvas></div>' +
      '<details class="nu-dream-wall-list"><summary>Elegir y ordenar imágenes</summary><div data-wall-list></div></details>' +
      '<div class="nu-dream-wall-actions"><button type="button" data-wall="share" hidden>Compartir / guardar</button><button type="button" data-wall="download" disabled>Descargar imagen</button></div>' +
      '<p class="nu-dream-wall-status" role="status"></p><details><summary>Cómo ponerlo de fondo</summary><p>En iPhone, guardá la imagen desde Compartir y elegila en Ajustes → Fondo de pantalla. En Android, abrila en Fotos y elegí Establecer como fondo. En una computadora, abrí la imagen descargada y elegila como fondo del escritorio.</p></details>';
    document.body.append(dialog);
    const canvas = dialog.querySelector("canvas");
    const status = dialog.querySelector('[role="status"]');
    const download = dialog.querySelector('[data-wall="download"]');
    const share = dialog.querySelector('[data-wall="share"]');
    const entries = items.map((item, i) => ({ photo: item.photo, text: item.text, id: i, selected: true }));
    const options = { orientation: "portrait", theme: "night", fit: "fill", title: "Mis sueños" };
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
          blob = result; download.disabled = false; status.textContent = "Imagen lista para guardar.";
          const file = new File([blob], filename(), { type: "image/jpeg" });
          share.hidden = !(navigator.canShare && navigator.canShare({ files: [file] }));
        }, "image/jpeg", 0.92);
      } catch {
        if (!closed && token === generation) status.textContent = "No se pudo preparar una imagen. Revisá las fotos seleccionadas.";
      }
    }
    function schedule() {
      const token = ++generation;
      blob = null; download.disabled = true; share.hidden = true;
      clearTimeout(timer); timer = setTimeout(() => render(token), 100);
    }
    dialog.addEventListener("input", e => {
      const key = e.target.dataset.wallInput;
      if (key && Object.hasOwn(options, key)) { options[key] = e.target.value; schedule(); }
    });
    dialog.addEventListener("change", e => {
      const key = e.target.dataset.wallInput;
      if (key && Object.hasOwn(options, key) && options[key] !== e.target.value) {
        options[key] = e.target.value; schedule();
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
      if (action === "download" && blob) {
        const url = URL.createObjectURL(blob), a = document.createElement("a");
        a.href = url; a.download = filename(); document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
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
    renderList(); dialog.showModal(); schedule();
  }

  return { load, save, readImage, layout, draw, open };
});
