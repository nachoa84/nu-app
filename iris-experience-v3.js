(() => {
  "use strict";
  const HISTORY = "nuIrisHistoryV3";
  const ACTIVE = "nuIrisActiveV3";
  const THREAD = "routineBotThreadV35";
  const covers = {
    sale: "assets/custom/iris-sale-cover-v3.webp",
    loi: "assets/custom/iris-loi-cover-v3.webp",
    lumi: "assets/custom/lumispa-boost-home-lumispa.webp"
  };
  const paths = {
    dots: '<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    spark: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/>',
    chat: '<path d="M20 11a7 7 0 0 1-7 7H9l-4 3v-5a7 7 0 0 1-2-5 8 8 0 0 1 9-8 8 8 0 0 1 8 8Z"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    play: '<path d="m9 5 11 7-11 7Z" fill="currentColor" stroke="none"/>',
    save: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    share: '<path d="M12 16V3m-5 5 5-5 5 5M5 13v7h14v-7"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 10v7M14 10v7"/>',
    arrow: '<path d="m9 6 6 6-6 6"/>',
    back: '<path d="m14 5-7 7 7 7"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>'
  };
  function icon(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || "") + '</svg>';
  }
  const curated = [
    {title:"Tu primera venta", description:"Acompañá a tu primer cliente en su compra.", query:"primera venta", cover:"sale"},
    {title:"Guía de LumiSpa", description:"Consultá la guía de uso de LumiSpa.", query:"como usar lumispa", cover:"lumi"},
    {title:"Consultar mi LOI", description:"Encontrá los videos para consultar tu LOI.", query:"loi", cover:"loi"}
  ];
  const today = [
    {title:"Plan de ganancias", description:"Consultá el plan y su capacitación.", query:"plan de ganancias", icon:"spark"},
    {title:"Info Center", description:"Encontrá información en la plataforma.", query:"info center", icon:"chat"}
  ];
  let mode = "home", root, thread, composer, screen, header, menu, active = null, owner = "";
  function profileOwner() {
    try {
      const p = typeof getRoutineProfile === "function" ? getRoutineProfile() || {} : {};
      return String(p.userId || p.id || p.email || p.name || p.firstName || "");
    } catch { return ""; }
  }
  const historyKey = () => HISTORY + ":" + encodeURIComponent(owner);
  const activeKey = () => ACTIVE + ":" + encodeURIComponent(owner);
  const $ = id => document.getElementById(id);
  const escFold = value => String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function readHistory() {
    try { const v = JSON.parse(localStorage.getItem(historyKey()) || "[]"); return Array.isArray(v) ? v.filter(x => x && Array.isArray(x.messages)) : []; }
    catch { return []; }
  }
  function writeHistory(items) {
    try { localStorage.setItem(historyKey(), JSON.stringify(items)); return true; }
    catch { if (typeof toast === "function") toast("No se pudo guardar el historial en este dispositivo.", {type:"info"}); return false; }
  }
  function setActive(id) {
    active = id || null;
    try { if (active) localStorage.setItem(activeKey(), active); else localStorage.removeItem(activeKey()); } catch {}
  }
  function titleFor(messages) {
    const first = messages.find(m => m.role === "user");
    return String(first?.text || "Conversación").trim().slice(0, 80);
  }
  function record(messages) {
    if (!messages.some(m => m.role === "user")) return;
    if (!active) setActive(globalThis.crypto?.randomUUID?.() || Date.now() + "-" + Math.random().toString(36).slice(2));
    const items = readHistory();
    const entry = {id:active, title:titleFor(messages), updatedAt:Date.now(), messages};
    const i = items.findIndex(x => x.id === active);
    if (i < 0) items.push(entry); else items[i] = entry;
    writeHistory(items);
  }
  function appendDetached(id, message) {
    const items = readHistory(), item = items.find(x => x.id === id);
    if (!item) return;
    item.messages.push(message);
    item.updatedAt = Date.now();
    writeHistory(items);
  }
  function makeButton(className, label, graphic, action) {
    const b = document.createElement("button");
    b.type = "button"; b.className = className;
    if (graphic) b.innerHTML = icon(graphic);
    if (label) { const s = document.createElement("span"); s.textContent = label; b.append(s); }
    b.onclick = action; return b;
  }
  function closeMenu() {
    if (!menu) return;
    menu.hidden = true; $("irisMoreBtn")?.setAttribute("aria-expanded", "false");
  }
  function setMode(next) {
    mode = next;
    if (!root) return;
    root.dataset.irisMode = next;
    const browsing = next === "history" || next === "discover";
    thread.hidden = browsing; composer.hidden = browsing; screen.hidden = !browsing;
    const title = $("irisHeaderTitle");
    title.replaceChildren();
    if (next === "home") {
      const brand = document.createElement("span"); brand.className = "iris-brand";
      brand.innerHTML = '<img src="assets/custom/nuskin-logo-icon.svg" alt=""><span>NU SKIN</span>';
      title.append(brand);
    } else {
      title.textContent = next === "history" ? "Conversaciones" : next === "discover" ? "Explorar" : "Iris";
      if (next === "chat") { const star = document.createElement("span"); star.className = "iris-title-star"; star.innerHTML = icon("spark"); title.append(star); }
    }
    $("irisMoreBtn").hidden = browsing;
    $("irisHistoryNewBtn").hidden = next !== "history";
    closeMenu();
    if (next === "history") renderHistory();
    if (next === "discover") renderDiscover();
  }
  function newChat(focus = false) {
    setActive(null);
    if (typeof resetBotConversation === "function") resetBotConversation({focus:false});
    setMode("home");
    if (focus) $("botInput")?.focus({preventScroll:true});
  }
  function openThread(id) {
    const item = readHistory().find(x => x.id === id);
    if (!item) return;
    setActive(id);
    try { localStorage.setItem(THREAD, JSON.stringify(item.messages)); } catch { return; }
    setMode("chat");
    renderBotConversation({scroll:true});
  }
  function confirmDelete(id) {
    closeMenu();
    const item = readHistory().find(x => x.id === id);
    if (!item) return;
    const dialog = document.createElement("dialog");
    dialog.className = "iris-v3-dialog";
    dialog.setAttribute("aria-labelledby", "irisDeleteTitle");
    dialog.innerHTML = '<div class="iris-v3-dialog-icon">' + icon("trash") + '</div><h2 id="irisDeleteTitle">¿Eliminar conversación?</h2><p>Se eliminará del historial de este dispositivo. Tus recursos guardados se conservan.</p><div class="iris-v3-dialog-actions"></div>';
    const actions = dialog.querySelector(".iris-v3-dialog-actions");
    actions.append(makeButton("iris-v3-secondary", "Cancelar", null, () => dialog.close()));
    actions.append(makeButton("iris-v3-primary", "Eliminar", null, () => {
      writeHistory(readHistory().filter(x => x.id !== id));
      if (active === id) newChat();
      dialog.close();
      if (mode === "history") renderHistory();
    }));
    dialog.addEventListener("close", () => dialog.remove(), {once:true});
    document.body.append(dialog); dialog.showModal();
    actions.firstElementChild.focus();
  }
  function ask(query) {
    if (!query || typeof botAsk !== "function") return;
    if (mode === "history" || mode === "discover") newChat();
    setMode("chat");
    botAsk(query);
  }
  function coverFor(title, preferred) {
    if (preferred && covers[preferred]) return covers[preferred];
    const s = escFold(title);
    return s.includes("lumispa") ? covers.lumi : s.includes("loi") ? covers.loi : s.includes("venta") || s.includes("negocio") ? covers.sale : "";
  }
  function topicCard(item, compact = false) {
    const b = document.createElement("button"); b.type = "button";
    b.className = compact ? "iris-suggest-card" : "iris-feature-card";
    const cover = coverFor(item.title, item.cover);
    if (!compact && cover) {
      const img = document.createElement("img"); img.className = "iris-feature-cover";
      img.src = cover; img.alt = ""; img.loading = "lazy"; b.append(img);
    }
    const copy = document.createElement("span"); copy.className = "iris-feature-copy";
    const title = document.createElement("strong"); title.textContent = item.title; copy.append(title);
    if (item.description) { const p = document.createElement("small"); p.textContent = item.description; copy.append(p); }
    b.append(copy);
    const mark = document.createElement("span"); mark.className = "iris-feature-mark"; mark.innerHTML = icon(compact ? (item.icon || "spark") : "arrow"); b.append(mark);
    b.onclick = () => ask(item.query);
    return b;
  }
  function heading(label, actionLabel, action) {
    const row = document.createElement("div"); row.className = "iris-section-heading";
    const h = document.createElement("h3"); h.textContent = label; row.append(h);
    if (actionLabel) row.append(makeButton("iris-text-action", actionLabel, null, action));
    return row;
  }
  function welcome() {
    const section = document.createElement("section"); section.className = "iris-v3-welcome";
    section.innerHTML = '<div class="iris-welcome-name">Iris <span>' + icon("spark") + '</span></div><p class="iris-welcome-caption">ASISTENTE DE NEGOCIO NU SKIN</p><h2>Hola, ¿en qué<br>te ayudo?</h2>';
    const chips = document.createElement("div"); chips.className = "iris-prompt-chips";
    [["Cómo usar LumiSpa","como usar lumispa"],["Consultar mi LOI","loi"]].forEach(([label,q]) => chips.append(makeButton("iris-prompt-chip",label,null,() => ask(q))));
    section.append(chips, heading("Temas populares","Ver todos",() => setMode("discover")));
    const cards = document.createElement("div"); cards.className = "iris-feature-carousel";
    curated.forEach(item => cards.append(topicCard(item))); section.append(cards);
    return section;
  }
  function searchField(placeholder, onInput) {
    const label = document.createElement("label"); label.className = "iris-screen-search";
    label.innerHTML = icon("search");
    const input = document.createElement("input"); input.type = "search"; input.placeholder = placeholder;
    input.setAttribute("aria-label", placeholder); input.oninput = () => onInput(input.value); label.append(input);
    return label;
  }
  function renderHistory() {
    screen.replaceChildren();
    const body = document.createElement("div"); body.className = "iris-library-body";
    const list = document.createElement("div"); list.className = "iris-history-list";
    function draw(q = "") {
      list.replaceChildren();
      const items = readHistory().sort((a,b) => b.updatedAt-a.updatedAt).filter(x => escFold(x.title + " " + x.messages.map(m => m.text || "").join(" ")).includes(escFold(q)));
      if (!items.length) { const p = document.createElement("p"); p.className = "iris-empty"; p.textContent = q ? "No hay conversaciones que coincidan." : "Tus conversaciones aparecerán acá cuando empieces a preguntar."; list.append(p); }
      items.forEach(item => {
        const row = document.createElement("div"); row.className = "iris-history-row";
        const open = document.createElement("button"); open.type = "button"; open.className = "iris-history-open";
        open.innerHTML = '<span class="iris-history-icon">' + icon("chat") + '</span>';
        const copy = document.createElement("span"); copy.className = "iris-history-copy";
        const title = document.createElement("strong"); title.textContent = item.title;
        const excerpt = document.createElement("small"); excerpt.textContent = item.messages.filter(m => m.role === "bot").at(-1)?.text || "Consulta en Iris";
        copy.append(title,excerpt); open.append(copy); open.onclick = () => openThread(item.id);
        const del = makeButton("iris-history-delete", "", "trash", () => confirmDelete(item.id));
        del.setAttribute("aria-label","Eliminar " + item.title); row.append(open,del); list.append(row);
      });
    }
    body.append(searchField("Buscar conversaciones...",draw), heading("Sugerencias de hoy"));
    const suggestions = document.createElement("div"); suggestions.className = "iris-suggest-grid";
    today.forEach(item => suggestions.append(topicCard(item,true)));
    body.append(suggestions, heading("Conversaciones recientes"),list); screen.append(body); draw();
  }
  function renderDiscover() {
    screen.replaceChildren();
    const body = document.createElement("div"); body.className = "iris-library-body";
    const grid = document.createElement("div"); grid.className = "iris-discover-grid";
    const catalog = [...curated];
    const seen = new Set(catalog.map(x => escFold(x.query)));
    (window.BotContent || []).forEach(item => {
      if (!item?.command || !item.title || seen.has(escFold(item.command))) return;
      seen.add(escFold(item.command));
      catalog.push({title:item.title, query:item.command, description:"Consultar en Iris"});
    });
    function draw(q = "") {
      grid.replaceChildren();
      const filtered = catalog.filter(x => escFold(x.title + " " + x.query).includes(escFold(q)));
      if (!filtered.length) { const p = document.createElement("p"); p.className = "iris-empty"; p.textContent = "No encontramos temas con esa búsqueda."; grid.append(p); }
      filtered.forEach(x => grid.append(topicCard(x)));
    }
    body.append(searchField("Buscar temas...",draw), heading("Temas disponibles"), grid); screen.append(body); draw();
  }
  function videoCard(block) {
    const raw = String(block.url || "");
    let url; try { url = new URL(raw, location.href); } catch { return null; }
    if (!["https:","http:"].includes(url.protocol)) return null;
    const card = document.createElement("div"); card.className = "iris-rich-card";
    const link = document.createElement("a"); link.className = "iris-rich-link"; link.href = url.href; link.target = "_blank"; link.rel = "noopener noreferrer";
    const cover = /desde pc|computadora|desktop/i.test(block.title || "") ? covers.sale : coverFor(block.title);
    const visual = document.createElement("span"); visual.className = "iris-rich-visual";
    if (cover) {
      const img = document.createElement("img"); img.src = cover; img.alt = ""; img.loading = "lazy"; visual.append(img);
    } else {
      visual.classList.add("iris-rich-placeholder");
    }
    const play = document.createElement("span"); play.className = "iris-rich-play"; play.innerHTML = icon("play");
    visual.append(play);
    const copy = document.createElement("span"); copy.className = "iris-rich-copy";
    const title = document.createElement("strong"); title.textContent = block.title || "Video tutorial";
    const desc = document.createElement("small"); desc.textContent = block.description || "Video tutorial";
    copy.append(title,desc); link.append(visual,copy); card.append(link);
    const actions = document.createElement("div"); actions.className = "iris-rich-actions";
    const share = makeButton("iris-rich-action","","share",async () => {
      try {
        if (navigator.share) await navigator.share({title:block.title || "Video",url:url.href});
        else if (navigator.clipboard) { await navigator.clipboard.writeText(url.href); if (typeof toast === "function") toast("Enlace copiado.", {type:"success"}); }
        else window.open(url.href,"_blank","noopener,noreferrer");
      } catch {}
    });
    share.setAttribute("aria-label","Compartir video"); actions.append(share);
    if (typeof toggleBotResponseSaved === "function") {
      const msg = {id:url.href, text:block.title || "Video", blocks:[block]};
      const saved = typeof isBotResponseSaved === "function" && isBotResponseSaved(msg);
      const save = makeButton("iris-rich-action" + (saved ? " is-saved" : ""),"","save",() => toggleBotResponseSaved(msg));
      save.setAttribute("aria-label",saved ? "Quitar video de guardados" : "Guardar video"); actions.append(save);
    }
    card.append(actions); return card;
  }
  function decorateMedia(card, block) {
    if (block.mediaType !== "video") return card;
    card.classList.add("iris-media-preview");
    const thumb = card.querySelector(".bot-resource-thumb");
    if (!thumb) return card;
    thumb.replaceChildren();
    const poster = block.poster || window.NuRoutineVideoPosters?.[block.src] || coverFor(block.title);
    if (poster) {
      const img = document.createElement("img"); img.src = poster; img.alt = ""; img.loading = "lazy"; thumb.append(img);
    } else thumb.classList.add("iris-rich-placeholder");
    const play = document.createElement("span"); play.className = "iris-rich-play"; play.innerHTML = icon("play"); thumb.append(play);
    return card;
  }
  function decorateThread(node, messages) {
    const last = messages.at(-1);
    if (!last || last.role !== "bot" || last.id === "greeting") return;
    const topic = escFold(last.topicId || "");
    let suggestions = [];
    if (topic === "loi") suggestions = [["Consultar trámites","tramites"],["Mi primera venta","primera venta"]];
    else if (topic.includes("lumispa")) suggestions = [["Ficha de LumiSpa","ficha tecnica lumispa"],["Mi primera venta","primera venta"]];
    else if (topic.includes("venta")) suggestions = [["Consultar mi LOI","loi"],["Cómo usar LumiSpa","como usar lumispa"]];
    if (!suggestions.length) return;
    const row = document.createElement("div"); row.className = "iris-followups";
    suggestions.forEach(([label,q]) => row.append(makeButton("iris-prompt-chip",label,null,() => ask(q))));
    node.append(row);
  }
  function rendered(started) {
    if (!root) return;
    if (started && mode === "home") setMode("chat");
    if (!started && mode === "chat") setMode("home");
  }
  function setup() {
    root = $("view-bot"); if (!root) return;
    thread = $("botThread"); composer = $("botForm"); screen = $("irisLibraryScreen"); header = root.querySelector(".bot-page-header"); menu = $("irisOptionsMenu");
    if (!thread || !composer || !screen || !header || !menu) return;
    owner = profileOwner();
    let stored = null; try { stored = localStorage.getItem(activeKey()); } catch {}
    const existing = readHistory();
    setActive(existing.some(x => x.id === stored) ? stored : null);
    try {
      const legacy = JSON.parse(localStorage.getItem(THREAD) || "null");
      if (!localStorage.getItem("nuIrisLegacyMigratedV3") && Array.isArray(legacy) && legacy.some(m => m.role === "user")) {
        record(legacy);
        localStorage.setItem("nuIrisLegacyMigratedV3","1");
      }
    } catch {}
    $("irisMoreBtn").innerHTML = icon("dots");
    $("irisHistoryNewBtn").innerHTML = icon("plus");
    $("irisComposePlus").innerHTML = icon("plus");
    $("irisMoreBtn").onclick = () => {
      const open = menu.hidden; menu.hidden = !open; $("irisMoreBtn").setAttribute("aria-expanded",String(open));
      const del = $("irisMenuDelete"); del.hidden = mode !== "chat" || !active;
    };
    $("irisMenuHistory").onclick = () => setMode("history");
    $("irisMenuNew").onclick = () => newChat(true);
    $("irisMenuDelete").onclick = () => confirmDelete(active);
    $("irisHistoryNewBtn").onclick = () => newChat(true);
    $("irisComposePlus").onclick = () => newChat(true);
    $("irisBackBtn").addEventListener("click", event => {
      if (mode === "home") return;
      event.preventDefault(); event.stopImmediatePropagation();
      setMode("home");
      if (!active) { try { localStorage.removeItem(THREAD); } catch {} }
      else {
        const current = readHistory().find(x => x.id === active);
        if (current) { try { localStorage.setItem(THREAD,JSON.stringify(current.messages)); } catch {} }
      }
      // Keep the archived conversation available from Conversaciones.
      setActive(null);
      try { localStorage.removeItem(THREAD); } catch {}
      renderBotConversation({scroll:false});
    }, true);
    document.addEventListener("click", e => { if (!menu.contains(e.target) && !$("irisMoreBtn").contains(e.target)) closeMenu(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });
    setMode("home");
    // A previous chat remains in the history. The landing screen starts fresh.
    setActive(null); try { localStorage.removeItem(THREAD); } catch {}
    renderBotConversation({scroll:false});
    const checkOwner = () => {
      const next = profileOwner();
      if (next === owner) return;
      owner = next; setActive(null);
      try { localStorage.removeItem(THREAD); } catch {}
      setMode("home"); renderBotConversation({scroll:false});
    };
    window.addEventListener("routine-profile-updated", checkOwner);
    window.addEventListener("routine-profile-synced", checkOwner);
    window.addEventListener("nu-main-view-change", e => {
      checkOwner();
      if (e.detail?.view === "bot" && mode === "home") renderBotConversation({scroll:false});
    });
  }
  window.NuIrisExperience = {
    welcome, record, appendDetached, videoCard, decorateMedia, decorateThread, rendered,
    session:() => active, isCurrent:id => active === id
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",setup,{once:true}); else setup();
})();
