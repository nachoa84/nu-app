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
    ["advice", "Asesoramiento y cierre", "Mensajes para conversar y acompañar la compra", "chat"],
    ["faq", "Uso y preguntas frecuentes", "Indicaciones y dudas del producto", "help"],
    ["docs", "Documentos", "Fichas técnicas en PDF", "file"],
  ];
  function dayWindow(current, total, size = 5) {
    const length = Math.min(Math.max(0, total), size);
    const start = Math.max(1, Math.min(current - Math.floor(length / 2), total - length + 1));
    return Array.from({length}, (_, i) => start + i);
  }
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
    module.exports = { products, sections, publicationMedia, dayWindow };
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
    copy: "M8 8h12v13H8z M16 8V3H3v13h5",
    calendar: "M4 6h16v15H4z M4 10h16 M8 3v6 M16 3v6",
    previous: "m15 5-7 7 7 7",
    next: "m9 5 7 7-7 7",
    download: "M12 3v12 m-5-5 5 5 5-5 M4 17v4h16v-4",
    external: "M13 4h7v7 M20 4 10 14 M10 6H5v14h14v-5",
    whatsapp: "M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.5-4.8a8.5 8.5 0 1 1 16-4.2Z M8.4 7.4c-.7.4-1.2 1.3-.9 2.4.6 2.6 3.5 5.6 6.2 6.2 1.1.3 2-.2 2.4-.9l.4-1.2-2.7-1.4-1 1a8 8 0 0 1-3.6-3.6l1-1-1.4-2.7z"
  };
  const icon = key => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (paths[key] || paths.arrow) + '"/></svg>';
  let productId = "", section = "", day = 1, allDays = false, collection = null, entryReturn = null;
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
  // Box resources are shown in their matching product sections.
  function boxActions(title) {
    const blocks = globalThis.NuProductGuideData?.["box-colageno"]?.blocks || [];
    return blocks.find(block => block.title === title)?.actions || [];
  }
  function boxResourceLinks(title) {
    if (productId !== "collagen-30") return "";
    return boxActions(title).filter(action => action.url).map(action =>
      '<a class="nu-guide-link" href="' + esc(action.url) + '" data-document-title="' +
      esc(action.title) + '" target="_blank" rel="noopener noreferrer">' + esc(action.title) + '</a>'
    ).join("");
  }
  function boxDocuments() {
    if (productId !== "collagen-30") return "";
    return boxActions("Fichas técnicas y estudios").filter(action => action.url).map(action =>
      '<div class="npc-doc"><span class="npc-symbol">' + icon("file") + '</span><div><strong>' +
      esc(action.title) + '</strong><small>' + esc(action.description || "PDF") +
      '</small></div><div class="npc-doc-actions">' +
      '<a class="npc-round-action" href="' + esc(action.url) + '" data-document-title="' + esc(action.title) +
      '" aria-label="Abrir ' + esc(action.title) + '"><span class="npc-round-icon">' + icon("external") +
      '</span><span>Abrir</span></a><a class="npc-round-action" href="' + esc(action.url) +
      '" download aria-label="Descargar ' + esc(action.title) + '"><span class="npc-round-icon">' +
      icon("download") + '</span><span>Descargar</span></a></div></div>'
    ).join("");
  }
  function documentLinks() {
    const p = products[productId];
    const docAction = (file, label, glyph, download) => '<a class="npc-round-action" href="' + docUrl(file) +
      (download ? '" download' : '" target="_blank" rel="noopener"') + ' aria-label="' + esc(label) +
      '"><span class="npc-round-icon">' + icon(glyph) + '</span><span>' + esc(label) + '</span></a>';
    const primary = [p.doc, p.extraDoc].filter(Boolean).map((f, i) =>
      '<div class="npc-doc"><span class="npc-symbol">' + icon("file") + '</span><div><strong>' +
      esc(i ? "Geles faciales · ficha técnica" : p.name + " · ficha técnica") +
      '</strong><small>PDF · Argentina</small></div><div class="npc-doc-actions">' +
      docAction(f, "Abrir", "external", false) + docAction(f, "Descargar", "download", true) + '</div></div>').join("") + boxDocuments();
    if (productId !== "galvanicspa-10") return primary;
    const faq = Object.values(days()).flatMap(day => day.blocks || []).find(block =>
      block.resourceKind === "document" && block.label === "Preguntas frecuentes.pdf" && block.url);
    if (!faq) return primary;
    return primary + '<div class="npc-doc"><span class="npc-symbol">' + icon("file") +
      '</span><div><strong>Galvanic Spa · Preguntas frecuentes</strong><small>PDF archivado</small></div>' +
      '<div class="npc-doc-actions"><a class="npc-round-action" href="' + esc(faq.url) +
      '" data-document-title="Galvanic Spa · Preguntas frecuentes">Abrir</a>' +
      '<a class="npc-round-action" href="' + esc(faq.url) + '" download>Descargar</a></div></div>';
  }
  const collectionLabels = {
    es: {publish:"Para publicar", day:"Día", of:"de", content:"Contenido por día", previous:"Día anterior", next:"Día siguiente", all:"Todos los días", material:"Material", materials:"materiales", image:"Imagen", video:"Video", loading:"Cargando materiales…", empty:"No hay materiales disponibles para este día.", retry:"Reintentar", complete:"Marcar día como hecho"},
    it: {publish:"Da pubblicare", day:"Giorno", of:"di", content:"Contenuti per giorno", previous:"Giorno precedente", next:"Giorno successivo", all:"Tutti i giorni", material:"Materiale", materials:"materiali", image:"Immagine", video:"Video", loading:"Caricamento…", empty:"Nessun materiale disponibile per questo giorno.", retry:"Riprova", complete:"Segna il giorno come completato"},
    pt: {publish:"Para publicar", day:"Dia", of:"de", content:"Conteúdo por dia", previous:"Dia anterior", next:"Dia seguinte", all:"Todos os dias", material:"Material", materials:"materiais", image:"Imagem", video:"Vídeo", loading:"Carregando materiais…", empty:"Não há materiais disponíveis para este dia.", retry:"Tentar novamente", complete:"Marcar dia como concluído"}
  };
  function calendarId() { return collection?.contentId || productId; }
  function allowedDay(n, total) {
    return window.NuContentCalendar ? window.NuContentCalendar.allowed(calendarId(), n, total) : n === 1;
  }
  function loadCalendar(id, initialDay, preserveDay = false) {
    const currentCollection = collection;
    const currentProduct = productId;
    const currentSection = section;
    window.NuContentCalendar?.open(id).then(state => {
      if (!state || collection !== currentCollection || productId !== currentProduct || section !== currentSection) return;
      if (!preserveDay && day === initialDay) day = state.day;
      render();
    }).catch(console.warn);
  }
  function dayPicker(total, lang = "es") {
    const l = collectionLabels[lang] || collectionLabels.es;
    const dayButton = n => '<button type="button" class="npc-day" data-npc="day:' + n +
      '" aria-label="' + l.day + ' ' + n + '" aria-pressed="' + (day === n) + '"' + (allowedDay(n,total) ? "" : " disabled") + '>' + n + '</button>';
    const stepButton = (n, label, glyph, disabled) =>
      '<button type="button" class="npc-day-step" data-npc="step:' + n + '" aria-label="' + label +
      '" title="' + label + '"' + (disabled ? " disabled" : "") + '>' + icon(glyph) + '</button>';
    const state=window.NuContentCalendar?.cached(calendarId());
    const percent=state ? (state.allAvailable ? 100 : Math.round(state.day / total * 100)) : 0;
    return '<section class="npc-day-picker" aria-label="Elegir día">' +
      '<div class="npc-day-head"><div><small>' + l.content + '</small><strong>' + l.day + ' ' + day + ' ' + l.of + ' ' + total + '</strong></div>' +
      '<div class="npc-day-tools">' + stepButton(-1, l.previous, "previous", day <= 1) +
      stepButton(1, l.next, "next", day >= total || !allowedDay(day+1,total)) +
      '<button type="button" class="npc-calendar" data-npc="all-days" aria-label="' + l.all + '" title="' + l.all + '" aria-expanded="' +
      allDays + '">' + icon("calendar") + '</button></div></div>' +
      '<div class="npc-calendar-track" role="progressbar" aria-label="Progreso del calendario" aria-valuenow="' + percent + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + percent + '%"></span></div>' +
      (allDays ? '<div class="npc-all-days">' + Array.from({length:total}, (_, i) => dayButton(i + 1)).join("") + '</div>' :
        '<div class="npc-days">' + dayWindow(day, total).map(dayButton).join("") + '</div>') + '</section>';
  }
  function roundAction(action, glyph, label) {
    return '<button type="button" class="npc-round-action" data-npc="' + action +
      '" aria-label="' + esc(label) + '"><span class="npc-round-icon">' + icon(glyph) +
      '</span><span>' + esc(label) + '</span></button>';
  }
  function render() {
    if (collection) { renderCollection(); return; }
    const el = rootEl(), p = products[productId];
    if (!el || !p) return;
    if (!section) {
      const blendArtwork = productId === "wellspa-10" || productId === "galvanicspa-10";
      const image = '<img src="' + esc(cover()) + '" alt="">';
      const artwork = blendArtwork ? '<span class="npc-hero-art">' + image + '</span>' : image;
      el.innerHTML = '<div class="npc-top">' + backButton() + '<div><span>Contenido</span><h1>' + esc(p.name) + '</h1></div></div>' +
        '<div class="npc-hero">' + artwork + '<div><small>Biblioteca de producto</small><strong>' +
        esc(p.name) + '</strong><span>' + esc(p.subtitle) + '</span></div></div>' +
        '<h2 class="npc-heading">Explorá el producto</h2><div class="npc-sections">' +
        sections.map(([id, label, sub, glyph], i) => '<button type="button" class="npc-tile npc-tone-' + (i % 4) +
          '" data-npc="section:' + id + '"><span class="npc-symbol">' + icon(glyph) + '</span><span class="npc-tile-copy"><strong>' +
          label + '</strong><small>' + sub + '</small></span><span class="npc-arrow">' + icon("arrow") + '</span></button>').join("") +
        '</div>';

      return;
    }
    const current = sections.find(s => s[0] === section);
    let body = "";
    if (section === "publish") {
      const total = countDays();
      body = dayPicker(total);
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
    } else if (section === "advice" && productId === "lumispa-10") {
      body = '<p class="npc-note">Guía archivada. Confirmá las promociones y la información del producto antes de compartir.</p><div data-npc-guide-resources></div>';
    } else if (section === "advice") {
      body = '<p class="npc-note">Adaptá cada mensaje a la conversación antes de compartirlo.</p>' +
        [["advice", "Cómo asesorar", p.advice, p.messages], ["close", "Cerrar la venta", p.close, p.closeMessages]]
          .map(([group, title, labels, messages]) => '<section class="npc-message-group"><h2 class="npc-heading">' +
            esc(title) + '</h2>' + labels.map((label, i) => {
              const key = productId + ":" + group + ":" + i;
              return '<article class="npc-message"><h3>' + esc(label) + '</h3><textarea rows="5" data-npc-draft="' + key +
                '" aria-label="' + esc(label) + '">' + esc(drafts.get(key) ?? messages[i]) + '</textarea><div class="npc-actions">' +
                roundAction("copy:" + group + ":" + i, "copy", "Copiar") +
                roundAction("share:" + group + ":" + i, "whatsapp", "WhatsApp") + '</div><small role="status" class="npc-status"></small></article>';
            }).join("") + '</section>').join("");
      if (productId === "collagen-30") body += '<section class="npc-message"><h2>Estrategia</h2><button type="button" class="nu-guide-link" data-npg="estrategia-colageno-europa" data-npg-product="collagen-30">Estrategia Colágeno Europa</button></section>';
    } else if (section === "faq") {
      const ref = reference[productId];
      body = '<p class="npc-note">Información de la ficha archivada de ' + esc(ref.year) +
        '. Confirmá las indicaciones con el rótulo o manual vigente.</p>' +
        '<article class="npc-message"><h2>Cómo se usa</h2><p>' + esc(ref.use) + '</p></article>' +
        '<h2 class="npc-heading">Preguntas frecuentes</h2>' +
        '<details class="npc-faq"><summary>¿Qué es ' + esc(p.name) + '?</summary><p>' + esc(ref.about) + '</p></details>' +
        p.questions.map((q, i) => '<details class="npc-faq"><summary>' + esc(q) + '</summary><p>' +
          esc(productId === "lumispa-10" && q === "¿Cómo se carga?"
            ? (globalThis.NuProductGuideData?.["como-usar-lumispa"]?.blocks || []).flatMap(b => b.sections || []).find(s => s.title === "Carga inicial")?.body || ref.answers[i]
            : ref.answers[i]) + '</p></details>').join("") +
        (productId === "collagen-30" ? '<section class="npc-message"><h2>Capacitación</h2>' + boxResourceLinks("Conocé el producto") + '</section>' : "") +
        (["lumispa-10", "wellspa-10", "galvanicspa-10"].includes(productId) ? '<p class="npc-note">Material de uso archivado. Verificá las indicaciones con el manual del modelo.</p><div data-npc-guide-resources></div>' : "");
    } else if (section === "docs") body = '<p class="npc-note">Documentación archivada · Argentina.</p>' + documentLinks();
    el.innerHTML = header(current[1], p.name) + body;
    const resources = el.querySelector("[data-npc-guide-resources]");
    if (resources) window.NuProductGuides?.mountSection(productId, section, resources);
  }
  // Media-only collections share the product gallery and day selector.
  function openCollection(config) {
    if (!config || !Number.isInteger(config.totalDays) || config.totalDays < 1) return;
    collection = config; productId = ""; section = "publish"; allDays = false;
    const initial = Number(config.initialDay || 1);
    day = Math.max(1, Math.min(config.totalDays, Number.isFinite(initial) ? Math.floor(initial) : 1));
    activateMainView("product-content"); render(); scrollTop();
    if (config.contentId) loadCalendar(config.contentId, day, config.preserveDay === true);
  }
  function renderCollection() {
    const el = rootEl(), c = collection;
    if (!el || !c) return;
    const items = c.getItems(day), l = collectionLabels[c.lang] || collectionLabels.es;
    let body = dayPicker(c.totalDays, c.lang);
    body += '<h2 class="npc-heading">' + l.day + ' ' + day + (Array.isArray(items) ? ' <small>· ' + items.length + ' ' + l.materials + '</small>' : '') + '</h2>';
    if (c.getError?.()) body += '<p class="npc-empty" role="status">' + esc(c.getError()) + '</p><button class="npc-legacy" type="button" data-npc="collection-retry">' + l.retry + '</button>';
    else if (!Array.isArray(items)) body += '<p class="npc-empty" role="status">' + l.loading + '</p>';
    else if (!items.length) body += '<p class="npc-empty">' + l.empty + '</p>';
    else body += '<div class="npc-media-grid">' + items.map((m, i) => {
      const poster = m.mediaType === "video" && typeof resolveRoutineVideoPoster === "function"
        ? resolveRoutineVideoPoster(m.src, m.poster) : (m.mediaType === "video" ? m.poster : (m.thumbSrc || m.src));
      return '<button type="button" class="npc-media" data-npc="media:' + i + '" aria-label="' + l.material + ' ' + (i + 1) + '">' +
        (poster ? '<img loading="lazy" alt="" src="' + esc(poster) + '">' : '<video preload="metadata" muted playsinline src="' + esc(m.src) + '"></video>') +
        (m.mediaType === "video" ? '<span class="npc-play">' + icon("play") + '</span>' : '') +
        '<small>' + l.material + ' ' + (i + 1) + ' · ' + (m.mediaType === "video" ? l.video : l.image) + '</small></button>';
    }).join("") + '</div>';
    body += '<p class="npc-status" role="status" id="npcCollectionStatus"></p>';
    el.innerHTML = header(l.publish, c.name) + body;
  }
  window.NuProductContent = {
    openCollection,
    openSection(id, target = "", onBack = null) {
      if (!products[id] || (target && !sections.some(s => s[0] === target))) return false;
      openProduct(id);
      entryReturn = typeof onBack === "function" ? onBack : null;
      if (target) { section = target; render(); scrollTop(); }
      return true;
    },
    openContent(id, requestedDay) {
      if (products[id]) {
        openProduct(id); section = "publish"; day = requestedDay; allDays = false; render(); scrollTop(); return true;
      }
      if (id.startsWith("lumispa-boost/") || id.includes("/")) {
        return window.NuInternationalContent?.open(id, requestedDay) || false;
      }
      const config = typeof ROUTINE_CATALOG !== "undefined" && ROUTINE_CATALOG[id];
      if (!config || config.category !== "supplements") return false;
      openCollection({contentId:id, preserveDay:true, name:config.title, totalDays:config.totalDays, initialDay:requestedDay,
        getItems:n => (getRoutineDays(id)[n]?.blocks || []).filter(b => b.type === "media" && b.src),
        onBack:() => activateMainView("suplementos")});
      return true;
    },
    refreshCollection: () => { if (collection) renderCollection(); }
  };
  function scrollTop() { window.scrollTo({top:0, behavior:"auto"}); }
  function openProduct(id) {
    if (!products[id]) return;
    collection = null; entryReturn = null; productId = id; section = ""; day = 1; allDays = false;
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
  // Supplement cards retain their original routine state and task view.
  document.addEventListener("click", event => {
    if (document.body.dataset.activeView !== "suplementos") return;
    const button = event.target.closest(".supplement-routines .home-routine-card[data-routine-id] button");
    const id = button?.closest("[data-routine-id]")?.dataset.routineId;
    const config = id && typeof ROUTINE_CATALOG !== "undefined" && ROUTINE_CATALOG[id];
    if (!config || config.category !== "supplements") return;
    event.preventDefault(); event.stopImmediatePropagation();
    setActiveRoutineV92(id);
    const state = window.NuRoutineReplayV1?.state(id);
    openCollection({
      contentId:id, name: config.title, totalDays: config.totalDays, initialDay: window.NuContentCalendar?.cached(id)?.day || 1,
      getItems: n => (getRoutineDays(id)[n]?.blocks || []).filter(b => b.type === "media" && b.src),
      onBack: () => activateMainView("suplementos"),

    });
  }, true);
  // Open archived PDFs inside Nu App so the back gesture can return to the product.
  document.addEventListener("click", event => {
    const link = event.target.closest?.(".npc-doc-actions a:not([download])");
    if (!link || !window.IrisFichaViewer || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !url.pathname.startsWith("/assets/iris/fichas-tecnicas/")) return;
    const title = link.closest(".npc-doc")?.querySelector("strong")?.textContent || "Ficha técnica";
    event.preventDefault();
    window.IrisFichaViewer.open({ title, url: url.pathname });
  });

  document.addEventListener("click", async event => {
    const button = event.target.closest("#nuProductContent [data-npc]");
    if (!button) return;
    const [action, value, item] = button.dataset.npc.split(":");
    if (action === "back" && collection) {
      const back = collection.onBack;
      collection = null; section = ""; productId = "";
      if (back) back(); else activateMainView("misrutinas");
    } else if (action === "collection-progress" && collection) {
      const progress = collection.onProgress;
      collection = null; section = ""; productId = "";
      progress?.();
    } else if (action === "collection-retry" && collection) {
      collection.onRetry?.();
    } else if (action === "collection-complete" && collection) {
      const c = collection, status = document.getElementById("npcCollectionStatus");
      button.disabled = true;
      try { await c.onComplete(day); if (collection === c) renderCollection(); }
      catch (error) { button.disabled = false; if (status) status.textContent = error.message || "No se pudo guardar."; }
    } else if (action === "back") {
      if (entryReturn) { const back = entryReturn; entryReturn = null; back(); }
      else if (section) { section = ""; render(); scrollTop(); }
      else { productId = ""; activateMainView("misrutinas"); }
    } else if (action === "progress") {
      setActiveRoutineV92(productId); activateMainView("rutina");
    } else if (action === "section") {
      section = value; day = 1; allDays = false;
      if (value === "publish") {
        day = window.NuContentCalendar?.cached(productId)?.day || 1;
        loadCalendar(productId, day);
      }
      render(); scrollTop();
    } else if (action === "all-days") {
      allDays = !allDays; render();
      rootEl().querySelector('[data-npc="all-days"]')?.focus({preventScroll:true});
    } else if (action === "day" || action === "step") {
      const total = collection ? collection.totalDays : countDays();
      const next = action === "day" ? Number(value) : day + Number(value);
      if (!allowedDay(next, total)) return;
      day = next; allDays = false;
      collection?.onDayChange?.(day); render();
      rootEl().querySelector('[data-npc="day:' + day + '"]')?.focus({preventScroll:true});
    } else if (action === "media") {
      if (collection) {
        const items = collection.getItems(day) || [];
        if (collection.openGallery) collection.openGallery(day, Number(value));
        else if (typeof openMediaPreview === "function") openMediaPreview(items, Number(value), day, {productStyle:true});
      } else if (typeof openMediaPreview === "function") openMediaPreview(media(day), Number(value), day, {productStyle:true});
    } else if (action === "copy" || action === "share") {
      const key = productId + ":" + value + ":" + item;
      const message = drafts.get(key) ?? products[productId][value === "advice" ? "messages" : "closeMessages"][Number(item)];
      const status = button.closest(".npc-message").querySelector(".npc-status");
      if (action === "share") {
        window.open("https://wa.me/?text=" + encodeURIComponent(message), "_blank", "noopener,noreferrer");
      } else {
        try { await navigator.clipboard.writeText(message); status.textContent = "Copiado"; }
        catch (_) { status.textContent = "No se pudo copiar. Podés seleccionar el texto."; }
      }
    }
  });
  for (const type of ["nu-international-catalog-ready", "nu-international-catalog-error", "nu-routine-replay-updated"]) {
    window.addEventListener(type, () => { if (collection && document.body.dataset.activeView === "product-content") renderCollection(); });
  }
  window.addEventListener("nu-main-view-change", event => {
    if (event.detail.view === "product-content" && (productId || collection)) render();
    else if (event.detail.view !== "product-content" && collection) { collection = null; section = ""; }
  });
})(typeof globalThis !== "undefined" ? globalThis : this);




