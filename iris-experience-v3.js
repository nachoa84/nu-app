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
    if (next !== "history") deletingId = null;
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
  let deletingId = null;
  function confirmDelete(id) {
    if (!readHistory().some(x => x.id === id)) return;
    deletingId = id;
    setMode("history");
    const cancel = $("irisDeleteCancel");
    if (cancel) {
      cancel.focus({preventScroll:true});
      cancel.closest(".iris-delete-confirm")?.scrollIntoView({block:"nearest"});
    }
  }
  function cancelDelete() {
    deletingId = null;
    renderHistory();
  }
  function deleteConversation(id) {
    if (!writeHistory(readHistory().filter(x => x.id !== id))) return;
    deletingId = null;
    if (active === id) newChat();
    setMode("history");
  }
  function deleteConfirmation(item) {
    const box = document.createElement("section");
    box.className = "iris-delete-confirm";
    box.setAttribute("aria-label","Confirmar eliminación");
    const label = document.createElement("small"); label.textContent = "Eliminar del historial";
    const title = document.createElement("strong"); title.textContent = item.title;
    const note = document.createElement("p"); note.textContent = "Se eliminará esta conversación de este dispositivo. Tus recursos guardados se conservan.";
    const actions = document.createElement("div"); actions.className = "iris-delete-actions";
    const cancel = makeButton("iris-delete-cancel","Cancelar",null,cancelDelete);
    cancel.id = "irisDeleteCancel";
    actions.append(cancel,makeButton("iris-delete-submit","Eliminar",null,() => deleteConversation(item.id)));
    box.append(label,title,note,actions);
    return box;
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
        if (item.id === deletingId) { list.append(deleteConfirmation(item)); return; }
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
  // Each resource remains searchable and opens its existing Iris response.
  const discoveryGroups = [
    {section:"Negocio", title:"Inicio y negocio", description:"Conocé la oportunidad y los primeros pasos.", ids:["oportunidad-negocio","primera-venta","plan-ganancias","loi","crear-nuevo-id","crear-oferta"]},
    {section:"Gestiones", title:"Trámites", description:"Documentación y cobro de comisiones por país.", ids:["tramites","tramites-argentina","tramites-chile","tramites-colombia","tramites-espana","tramites-italia","tramites-mexico","tramites-peru"], variants:true},
    {section:"Gestiones", title:"Cuenta y pedidos", description:"Gestioná tu cuenta y tus pedidos.", ids:["cambio-miembro-afiliado","cambio-cliente-miembro-colombia","verificar-datos-cuenta","cancelacion-pedidos"]},
    {section:"Productos", title:"Cómo usar", description:"Guías de uso de productos y tecnologías.", ids:["como-usar","como-usar-lumispa","como-usar-wellspa","como-usar-galvanic-spa","como-usar-boost","como-usar-facial-spa","como-usar-face-wash-180","como-usar-collagen"], variants:true},
    {section:"Productos", title:"Información y asesoramiento", description:"Fichas y recursos para compartir y asesorar.", ids:["fichas-tecnicas","asesorar-lumispa","box-colageno","estrategia-colageno-europa"]},
    {section:"Herramientas", title:"Plataformas y recursos", description:"Accedé a las herramientas de Nu Skin.", ids:["info-center","stela","vera","navegar-pagina","catalogos","galeria-oficial","info-argentina","comunidad-llamadas"]}
  ];
  function discoverCatalog() {
    const entries = (window.BotContent || []).filter(x => x && x.id && x.command && x.title);
    const byId = new Map(entries.map(x => [x.id,x]));
    const used = new Set();
    const groups = discoveryGroups.map(g => {
      const items = g.ids.map(id => byId.get(id)).filter(x => x && !used.has(x.id));
      items.forEach(x => used.add(x.id));
      return {...g, items};
    }).filter(g => g.items.length);
    entries.forEach(x => {
      if (!used.has(x.id)) groups.push({section:"Otros temas",title:x.title,description:"",items:[x]});
    });
    return groups;
  }
  function matchesDiscovery(item, group, query) {
    const words = escFold(query).trim().split(/\s+/).filter(Boolean);
    const haystack = escFold([group.title,group.section,item.title,item.command,...(item.aliases || []),...(item.phrases || []),...(item.keywords || [])].join(" "));
    return words.every(word => haystack.includes(word));
  }
  function renderDiscover() {
    screen.replaceChildren();
    const body = document.createElement("div"); body.className = "iris-library-body";
    const results = document.createElement("div"); results.className = "iris-discovery-results";
    const groups = discoverCatalog();
    function draw(q = "") {
      results.replaceChildren();
      let lastSection = "", count = 0;
      groups.forEach(group => {
        const items = group.items.filter(item => matchesDiscovery(item,group,q));
        if (!items.length) return;
        count += items.length;
        if (group.section !== lastSection) {
          results.append(heading(group.section)); lastSection = group.section;
        }
        const card = document.createElement("section"); card.className = "iris-discovery-card";
        const title = document.createElement("strong"); title.textContent = group.title;
        const description = document.createElement("p"); description.textContent = group.description;
        card.append(title);
        if (group.description) card.append(description);
        const choices = document.createElement("div"); choices.className = "iris-discovery-choices";
        items.forEach(item => {
          let label = item.title;
          if (group.variants && label.startsWith(group.title + " · ")) label = label.slice(group.title.length + 3);
          else if (group.variants && label === group.title) label = "General";
          const button = makeButton("iris-discovery-choice",label,null,() => ask(item.command));
          button.setAttribute("aria-label","Consultar " + item.title);
          choices.append(button);
        });
        card.append(choices); results.append(card);
      });
      if (!count) {
        const p = document.createElement("p"); p.className = "iris-empty";
        p.textContent = "No encontramos temas con esa búsqueda."; results.append(p);
      }
    }
    body.append(searchField("Buscar temas o países...",draw),results);
    screen.append(body); draw();
  }
  function youtubePoster(raw) {
    try {
      const url = new URL(raw,location.href);
      const host = url.hostname.toLowerCase();
      let id = "";
      if (host === "youtu.be") id = url.pathname.split("/")[1] || "";
      else if (["youtube.com","www.youtube.com","m.youtube.com","www.youtube-nocookie.com","youtube-nocookie.com"].includes(host)) {
        const parts = url.pathname.split("/");
        id = parts[1] === "watch" ? url.searchParams.get("v") || "" :
          ["shorts","embed","live"].includes(parts[1]) ? parts[2] || "" : "";
      }
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg" : "";
    } catch { return ""; }
  }
  function addPoster(visual, candidates) {
    const sources = [...new Set(candidates.filter(Boolean))];
    if (!sources.length) { visual.classList.add("iris-rich-placeholder"); return; }
    const img = document.createElement("img"); img.alt = ""; img.loading = "lazy";
    img.referrerPolicy = "no-referrer";
    let index = 0;
    img.onerror = () => {
      index++;
      if (index < sources.length) img.src = sources[index];
      else { img.remove(); visual.classList.add("iris-rich-placeholder"); }
    };
    img.src = sources[0]; visual.append(img);
  }
  function videoCard(block) {
    const raw = String(block.url || "");
    let url; try { url = new URL(raw, location.href); } catch { return null; }
    if (!["https:","http:"].includes(url.protocol)) return null;
    const card = document.createElement("div"); card.className = "iris-rich-card";
    const link = document.createElement("a"); link.className = "iris-rich-link"; link.href = url.href; link.target = "_blank"; link.rel = "noopener noreferrer";
    const fallback = /desde pc|computadora|desktop/i.test(block.title || "") ? covers.loi : coverFor(block.title);
    const visual = document.createElement("span"); visual.className = "iris-rich-visual";
    addPoster(visual,[block.poster,youtubePoster(url.href),fallback]);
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
  function addLocalVideoFrame(visual, src) {
    let url;
    try { url = new URL(src,location.href); } catch { return false; }
    if (!src || url.origin !== location.origin || !["http:","https:"].includes(url.protocol)) return false;
    visual.classList.add("iris-rich-placeholder");
    const video = document.createElement("video");
    video.muted = true; video.playsInline = true; video.preload = "metadata";
    video.setAttribute("aria-hidden","true"); video.tabIndex = -1;
    video.addEventListener("loadedmetadata",() => {
      if (Number.isFinite(video.duration) && video.duration > 0.2) {
        try { video.currentTime = Math.min(0.2,video.duration / 2); } catch {}
      }
    },{once:true});
    video.addEventListener("loadeddata",() => visual.classList.remove("iris-rich-placeholder"),{once:true});
    video.addEventListener("error",() => video.remove(),{once:true});
    visual.append(video);
    const load = () => { video.src = url.href; };
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); load(); }
      });
      observer.observe(visual);
    } else load();
    return true;
  }
  function decorateMedia(card, block) {
    if (block.mediaType !== "video") return card;
    card.classList.add("iris-media-preview");
    const thumb = card.querySelector(".bot-resource-thumb");
    if (!thumb) return card;
    thumb.replaceChildren();
    const poster = block.poster || window.NuRoutineVideoPosters?.[block.src];
    if (poster) addPoster(thumb,[poster,coverFor(block.title)]);
    else if (!addLocalVideoFrame(thumb,block.src)) addPoster(thumb,[youtubePoster(block.src),coverFor(block.title)]);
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

