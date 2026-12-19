/* Product content for the four established Nu App collections. */
(function (root) {
  "use strict";
  const products = {
    "collagen-30": {
      name: "Collagen+", subtitle: "Suplemento de colágeno", doc: "collagen-plus.pdf",
      focus: "preparación y composición", use: "preparación", topic: "¿Ya consumís algún colágeno?",
      questions: ["¿Qué ingredientes contiene?", "¿Cómo se prepara?", "¿Cuántas porciones trae?", "¿Qué advertencias indica el envase?"],
      advice: ["¿Cómo presento Collagen+?", "Si ya consume otro colágeno", "¿Cómo explico su composición?"],
      messages: [
        "¡Hola, [nombre]! ¿Qué te interesó de Collagen+? Si querés, te comparto la ficha con sus ingredientes y la forma de preparación.",
        "¿Ya estás tomando algún colágeno? Si me contás cuál, podemos revisar juntos la información de ambos productos.",
        "Te comparto la ficha de Collagen+ para que puedas ver sus ingredientes y las indicaciones del producto. ¿Qué te gustaría saber?"
      ],
      close: ["Primer pedido", "Precio y disponibilidad", "Retomar una consulta"],
      closeMessages: [
        "Si querés probar Collagen+, puedo ayudarte a revisar las opciones para tu primer pedido. ¿Te paso el precio actualizado?",
        "¿Querés que confirme el precio y la disponibilidad de Collagen+ en tu país?",
        "¡Hola, [nombre]! ¿Pudiste revisar la información de Collagen+? Si te quedó alguna duda, la vemos juntas."
      ]
    },
    "lumispa-10": {
      name: "LumiSpa", subtitle: "Cuidado facial", doc: "ageloc-lumispa-io.pdf",
      focus: "limpieza facial", use: "uso facial", topic: "¿Cómo es tu rutina de limpieza facial?",
      questions: ["¿Cómo se utiliza LumiSpa?", "¿Qué limpiador corresponde al sistema?", "¿Cómo se carga?", "¿Cómo se limpia el dispositivo?"],
      advice: ["¿Cómo presento LumiSpa?", "Si ya tiene una rutina facial", "¿Cómo explico su uso?"],
      messages: [
        "¡Hola, [nombre]! ¿Qué te llamó la atención de LumiSpa? Contame cómo es tu limpieza facial y te comparto la información del sistema.",
        "¿Qué productos usás hoy para limpiar tu rostro? Podemos revisar qué incluye LumiSpa y cómo encaja en tu rutina.",
        "Te comparto las indicaciones de uso de LumiSpa. ¿Querés que repasemos juntas los pasos del manual?"
      ],
      close: ["Elegir el sistema", "Precio y disponibilidad", "Retomar una consulta"],
      closeMessages: [
        "¿Querés que revisemos qué opción de LumiSpa está disponible para tu rutina antes de hacer el pedido?",
        "Si te interesa avanzar con LumiSpa, te confirmo el precio actualizado y las opciones de pago. ¿Te parece?",
        "¡Hola, [nombre]! ¿Pudiste mirar la información de LumiSpa? ¿Qué duda te quedó?"
      ]
    },
    "galvanicspa-10": {
      name: "Galvanic Spa", subtitle: "Cuidado facial", doc: "ageloc-galvanic-spa.pdf", extraDoc: "geles-faciales-galvanic-spa.pdf",
      focus: "sistema y geles", use: "uso del sistema", topic: "¿Qué buscás en tu rutina de cuidado facial?",
      questions: ["¿Qué incluye el sistema?", "¿Qué geles corresponden?", "¿Cómo se utiliza?", "¿Qué precauciones indica el manual?"],
      advice: ["¿Cómo presento Galvanic Spa?", "Si consulta por los geles", "¿Cómo explico el sistema?"],
      messages: [
        "¡Hola, [nombre]! ¿Qué te interesó de Galvanic Spa? Te comparto la información del sistema para que veas qué incluye.",
        "¿Querés que revisemos los geles indicados para Galvanic Spa? Te puedo pasar la ficha correspondiente.",
        "Te comparto el manual de Galvanic Spa con las indicaciones del sistema. ¿Qué parte te gustaría que repasemos?"
      ],
      close: ["Revisar el sistema", "Precio y disponibilidad", "Retomar una consulta"],
      closeMessages: [
        "¿Querés que repasemos qué incluye Galvanic Spa y qué geles necesitás antes de hacer el pedido?",
        "Si querés avanzar con Galvanic Spa, puedo confirmar el precio y las opciones de pago disponibles.",
        "¡Hola, [nombre]! ¿Pudiste revisar la información de Galvanic Spa? Si te quedó alguna duda, la vemos juntas."
      ]
    },
    "wellspa-10": {
      name: "WellSpa", subtitle: "Cuidado corporal", doc: "ageloc-wellspa-io.pdf",
      focus: "rutina corporal", use: "uso corporal", topic: "¿Cómo es tu rutina de cuidado corporal?",
      questions: ["¿Cómo se utiliza WellSpa?", "¿Qué producto se usa con el dispositivo?", "¿Cómo se carga?", "¿Qué precauciones indica el manual?"],
      advice: ["¿Cómo presento WellSpa?", "Si consulta por el gel", "¿Cómo explico su uso?"],
      messages: [
        "¡Hola, [nombre]! ¿Qué te llamó la atención de WellSpa? Contame cómo es tu rutina de cuidado corporal y te comparto la información.",
        "Te puedo compartir la ficha de WellSpa para que revises qué producto corresponde usar con el dispositivo. ¿Te parece?",
        "Te comparto las indicaciones de WellSpa. ¿Querés que repasemos los pasos del manual?"
      ],
      close: ["Primer pedido", "Precio y disponibilidad", "Retomar una consulta"],
      closeMessages: [
        "¿Querés que revisemos qué incluye WellSpa y las opciones disponibles para tu primer pedido?",
        "Si querés avanzar con WellSpa, puedo confirmar el precio actualizado y las opciones de pago.",
        "¡Hola, [nombre]! ¿Pudiste mirar la información de WellSpa? ¿Qué duda te quedó?"
      ]
    }
  };
  const reference = {
    "collagen-30": {
      year: "2021",
      about: "La ficha archivada describe un suplemento en polvo con péptidos de colágeno, luteína y fitoceramidas. El rótulo declara derivados de trigo.",
      use: "La ficha archivada indica disolver una medida en 200 ml de agua una vez al día. Confirmá las indicaciones del rótulo vigente.",
      answers: [
        "La ficha archivada enumera péptidos de colágeno, luteína y otros ingredientes. Consultá la lista completa y los alérgenos en el rótulo.",
        "La ficha archivada indica disolver una medida en 200 ml de agua. Seguí el rótulo vigente.",
        "La ficha archivada indica 30 porciones por envase. Comprobá la presentación disponible.",
        "La ficha archivada advierte que no debe utilizarse durante el embarazo, la lactancia ni en niños. Consultá el rótulo vigente y al profesional de salud."
      ]
    },
    "lumispa-10": {
      year: "2022",
      about: "La ficha archivada presenta LumiSpa iO como un sistema de limpieza facial con cabezal de silicona y limpiadores de tratamiento.",
      use: "La ficha archivada describe la limpieza sobre el rostro húmedo con el limpiador del sistema. Consultá el manual vigente para los pasos y las precauciones.",
      answers: [
        "La ficha archivada describe su uso como paso de limpieza facial. Revisá el manual del modelo antes de usarlo.",
        "La ficha presenta limpiadores de tratamiento para distintos tipos de piel. Consultá las opciones compatibles disponibles.",
        "Consultá el manual del modelo para el procedimiento de carga.",
        "La ficha archivada remite a las indicaciones de cuidado del cabezal. Revisá el manual para limpiarlo correctamente."
      ]
    },
    "galvanicspa-10": {
      year: "2019",
      about: "La ficha archivada describe un sistema galvánico con cabezales intercambiables y productos compatibles.",
      use: "La ficha remite al manual de usuario para cada combinación de cabezal y producto. Revisá las precauciones antes de usarlo.",
      answers: [
        "La ficha describe el dispositivo y sus cabezales conductores. El contenido del kit puede variar según la presentación.",
        "La ficha menciona los geles faciales Galvanic Spa con ageLOC. Consultá su ficha y el manual para confirmar la combinación.",
        "El procedimiento depende del cabezal y del producto. Consultá el manual de usuario.",
        "La ficha incluye advertencias sobre piel sensible, implantes y otras condiciones. Revisá la sección de precauciones del manual y consultá a un profesional de salud cuando corresponda."
      ]
    },
    "wellspa-10": {
      year: "2023",
      about: "La ficha archivada describe WellSpa iO como un sistema de cuidado corporal con microcorriente adaptativa.",
      use: "La ficha remite al manual de usuario para la seguridad y a Vera para las instrucciones de las rutinas.",
      answers: [
        "La ficha remite al manual de usuario y a las instrucciones de la rutina en Vera.",
        "La ficha identifica productos compatibles para el sistema. Revisá el producto indicado para la rutina elegida.",
        "Consultá el manual de usuario del modelo para las indicaciones de carga.",
        "La ficha remite al manual de usuario para la información de seguridad. Revisalo antes de usar el dispositivo."
      ]
    }
  };
  const sections = [
    ["publish", "Para publicar", "Imágenes y videos por día", "image"],
    ["advice", "Cómo asesorar", "Mensajes para conversar", "chat"],
    ["close", "Cerrar la venta", "Mensajes para acompañar la compra", "check"],
    ["faq", "Preguntas frecuentes", "Consultas sobre el producto", "help"],
    ["use", "Cómo se usa", "Indicaciones del producto", "play"],
    ["docs", "Documentos", "Fichas técnicas en PDF", "file"],
    ["about", "Conocé el producto", "Características y diferenciales", "spark"]
  ];
  // Preserve original ordering. The legacy collections mix training media and
  // publications. Exclude explicitly named tutorials and media before the
  // publishing invitation when the source contains one.
  function publicationMedia(id, dayNumber, blocks) {
    if (!Array.isArray(blocks)) return [];
    let boundary = -1;
    if (id !== "collagen-30" && Number(dayNumber) === 1) {
      boundary = blocks.findIndex(b => b.type === "text" && /publica el siguiente material/i.test(b.content || ""));
      if (boundary < 0) return [];
    }
    return blocks.filter((b, i) => i > boundary && b.type === "media" && b.src &&
      !/tutorial|capacitaci[oó]n|educativo/i.test(b.label || ""));
  }
  if (typeof module === "object" && module.exports) {
    module.exports = { products, sections, publicationMedia };
    return;
  }
  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g,
    c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
  const paths = {
    image: "M3 4h18v16H3z M3 16l6-6 5 5 3-3 4 4",
    chat: "M4 4h16v12H9l-5 4z M8 9h8 M8 12h5",
    check: "M5 12l5 5L20 7",
    help: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M9 8a3 3 0 0 1 6 1c0 2-3 2-3 5 M12 17h.01",
    play: "M8 5l12 7-12 7z",
    file: "M5 2h9l5 5v15H5z M14 2v6h5 M8 13h8 M8 17h8",
    spark: "M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z",
    back: "M15 5l-7 7 7 7",
    arrow: "M5 12h14 M13 6l6 6-6 6",
    copy: "M8 8h12v13H8z M16 8V3H3v13h5"
  };
  const icon = key => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + paths[key] + '"/></svg>';
  let productId = "", section = "", day = 1;
  const drafts = new Map();
  const rootEl = () => document.getElementById("nuProductContent");
  const docUrl = file => "/assets/iris/fichas-tecnicas/es-ar/" + file;
  const cover = () => typeof ROUTINE_CATALOG !== "undefined" ? ROUTINE_CATALOG[productId]?.cover || "" : "";
  const days = () => typeof getRoutineDays === "function" ? getRoutineDays(productId) || {} : {};
  const countDays = () => Object.keys(days()).length;
  const media = n => publicationMedia(productId, n, days()[n]?.blocks);
  const backButton = () => '<button class="npc-back" type="button" data-npc="back" aria-label="Volver">' + icon("back") + '</button>';
  function header(title, subtitle) {
    return '<div class="npc-top">' + backButton() + '<div><span>Contenido</span><h1>' + esc(title) + '</h1></div></div>' +
      (subtitle ? '<p class="npc-sub">' + esc(subtitle) + '</p>' : "");
  }
  function documentLinks() {
    const p = products[productId];
    return [p.doc, p.extraDoc].filter(Boolean).map((f, i) =>
      '<div class="npc-doc"><span class="npc-symbol">' + icon("file") + '</span><div><strong>' +
      esc(i ? "Geles faciales · ficha técnica" : p.name + " · ficha técnica") +
      '</strong><small>PDF · Argentina</small></div><a href="' + docUrl(f) + '" target="_blank" rel="noopener">Abrir</a>' +
      '<a href="' + docUrl(f) + '" download aria-label="Descargar PDF">↓</a></div>').join("");
  }
  function render() {
    const el = rootEl(), p = products[productId];
    if (!el || !p) return;
    if (!section) {
      el.innerHTML = '<div class="npc-top">' + backButton() + '<div><span>Contenido</span><h1>' + esc(p.name) + '</h1></div></div>' +
        '<div class="npc-hero"><img src="' + esc(cover()) + '" alt=""><div><small>Biblioteca de producto</small><strong>' +
        esc(p.name) + '</strong><span>' + esc(p.subtitle) + '</span></div></div>' +
        '<h2 class="npc-heading">Explorá el producto</h2><div class="npc-sections">' +
        sections.map(([id, label, sub, glyph], i) => '<button type="button" class="npc-tile npc-tone-' + (i % 4) +
          '" data-npc="section:' + id + '"><span class="npc-symbol">' + icon(glyph) + '</span><span class="npc-tile-copy"><strong>' +
          label + '</strong><small>' + sub + '</small></span><span class="npc-arrow">' + icon("arrow") + '</span></button>').join("") + '</div>';
      el.insertAdjacentHTML("beforeend", '<button class="npc-legacy" type="button" data-npc="progress">Ver progreso anterior ' + icon("arrow") + '</button>');
      return;
    }
    const current = sections.find(s => s[0] === section);
    let body = "";
    if (section === "publish") {
      const total = countDays();
      body = '<div class="npc-days" aria-label="Elegir día">' + Array.from({length:total}, (_, i) =>
        '<button type="button" data-npc="day:' + (i + 1) + '" aria-pressed="' + (day === i + 1) + '">Día ' + (i + 1) + '</button>').join("") + '</div>';
      const items = media(day);
      body += '<h2 class="npc-heading">Día ' + day + ' <small>· ' + items.length + ' materiales</small></h2>';
      body += items.length ? '<div class="npc-media-grid">' + items.map((m, i) => {
        const poster = m.mediaType === "video" && typeof resolveRoutineVideoPoster === "function"
          ? resolveRoutineVideoPoster(m.src, m.poster) : m.src;
        return '<button type="button" class="npc-media" data-npc="media:' + i + '" aria-label="Abrir material ' + (i + 1) + '">' +
          (poster ? '<img loading="lazy" alt="" src="' + esc(poster) + '">' : '<video preload="metadata" muted playsinline src="' + esc(m.src) + '"></video>') +
          (m.mediaType === "video" ? '<span class="npc-play">' + icon("play") + '</span>' : '') +
          '<small>Material ' + (i + 1) + ' · ' + (m.mediaType === "video" ? "Video" : "Imagen") + '</small></button>';
      }).join("") + '</div>' : '<p class="npc-empty">No hay materiales para publicar identificados en este día.</p>';
    } else if (section === "advice" || section === "close") {
      const labels = section === "advice" ? p.advice : p.close;
      const messages = section === "advice" ? p.messages : p.closeMessages;
      body = '<p class="npc-note">Adaptá cada mensaje a la conversación antes de compartirlo.</p>' + labels.map((label, i) => {
        const key = productId + ":" + section + ":" + i;
        return '<article class="npc-message"><h2>' + esc(label) + '</h2><textarea rows="5" data-npc-draft="' + key +
          '" aria-label="' + esc(label) + '">' + esc(drafts.get(key) ?? messages[i]) + '</textarea><div class="npc-actions">' +
          '<button type="button" data-npc="copy:' + i + '">' + icon("copy") + ' Copiar</button>' +
          '<button type="button" data-npc="share:' + i + '">WhatsApp</button></div><small role="status" class="npc-status"></small></article>';
      }).join("");
    } else if (section === "faq") {
      body = '<p class="npc-note">Respuestas basadas en la ficha archivada de ' + reference[productId].year +
        '. Confirmá la información con el rótulo o manual vigente.</p>' +
        p.questions.map((q, i) => '<details class="npc-faq"><summary>' + esc(q) + '</summary><p>' +
          esc(reference[productId].answers[i]) + '</p><a href="' + docUrl(p.doc) +
          '" target="_blank" rel="noopener">Consultar ficha técnica</a></details>').join("");
    } else if (section === "docs") body = '<p class="npc-note">Documentación archivada · Argentina.</p>' + documentLinks();
    else if (section === "use") {
      body = '<article class="npc-message"><h2>Indicaciones de uso</h2><p>' +
        esc(reference[productId].use) + '</p><small>Ficha archivada · ' + reference[productId].year +
        '</small></article>' + documentLinks();
    } else if (section === "about") {
      body = '<article class="npc-message"><h2>Características</h2><p>' +
        esc(reference[productId].about) + '</p><small>Ficha archivada · ' + reference[productId].year +
        '</small></article>' + documentLinks();
    }
    el.innerHTML = header(current[1], p.name) + body;
  }
  function scrollTop() { window.scrollTo({top:0, behavior:"auto"}); }
  function openProduct(id) {
    if (!products[id]) return;
    productId = id; section = ""; day = 1;
    activateMainView("product-content");
    render(); scrollTop();
  }
  function labelProductCards() {
    document.querySelectorAll(".home-routine-card[data-routine-id]").forEach(card => {
      const id = card.dataset.routineId;
      if (!products[id]) return;
      const label = card.querySelector(".home-routine-day");
      const button = card.querySelector("button");
      if (label && label.textContent !== (id === "collagen-30" ? "30" : "10") + " días de contenido")
        label.textContent = (id === "collagen-30" ? "30" : "10") + " días de contenido";
      if (button) {
        const text = button.querySelector("span");
        if (text && text.textContent !== "Explorar contenido") text.textContent = "Explorar contenido";
        button.setAttribute("aria-label", "Explorar contenido de " + products[id].name);
      }
    });
  }
  function observeCards() {
    labelProductCards();
    const list = document.querySelector(".home-routines");
    if (list) new MutationObserver(labelProductCards).observe(list, {childList:true, subtree:true});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", observeCards, {once:true});
  else observeCards();
  document.addEventListener("click", event => {
    const cardButton = event.target.closest(".home-routine-card[data-routine-id] button");
    if (!cardButton || !document.body.classList.contains("nu-routines-tab")) return;
    const id = cardButton.closest("[data-routine-id]")?.dataset.routineId;
    if (!products[id]) return;
    event.preventDefault(); event.stopImmediatePropagation(); openProduct(id);
  }, true);
  window.addEventListener("routine-profile-updated", () => drafts.clear());
  document.addEventListener("input", event => {
    const key = event.target.dataset?.npcDraft;
    if (key) drafts.set(key, event.target.value);
  });
  document.addEventListener("click", async event => {
    const button = event.target.closest("#nuProductContent [data-npc]");
    if (!button) return;
    const [action, value] = button.dataset.npc.split(":");
    if (action === "back") {
      if (section) { section = ""; render(); scrollTop(); }
      else { productId = ""; activateMainView("misrutinas"); }
    } else if (action === "progress") {
      setActiveRoutineV92(productId); activateMainView("rutina");
    } else if (action === "section") {
      section = value; day = 1; render(); scrollTop();
    } else if (action === "day") {
      day = Number(value); render();
      rootEl().querySelector('[data-npc="day:' + day + '"]')?.scrollIntoView({block:"nearest", inline:"center"});
    } else if (action === "media") {
      if (typeof openMediaPreview === "function") openMediaPreview(media(day), Number(value), day);
    } else if (action === "copy" || action === "share") {
      const key = productId + ":" + section + ":" + value;
      const message = drafts.get(key) ?? products[productId][section === "advice" ? "messages" : "closeMessages"][Number(value)];
      const status = button.closest(".npc-message").querySelector(".npc-status");
      if (action === "share") {
        window.open("https://wa.me/?text=" + encodeURIComponent(message), "_blank", "noopener,noreferrer");
      } else {
        try { await navigator.clipboard.writeText(message); status.textContent = "Copiado"; }
        catch (_) { status.textContent = "No se pudo copiar. Podés seleccionar el texto."; }
      }
    }
  });
  window.addEventListener("nu-main-view-change", event => {
    if (event.detail.view === "product-content" && productId) render();
  });
})(typeof globalThis !== "undefined" ? globalThis : this);

