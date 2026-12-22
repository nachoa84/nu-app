const BOT_THREAD_KEY = "routineBotThreadV35";
const BOT_SAVED_KEY = "routineBotSavedResponsesV35";
const BOT_GREETING = "Hola 👋 Soy Iris. ¿En qué te puedo ayudar hoy?";

function normalizeBotText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}+#]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function createBotMessage(role, payload) {
  if (role === "user") {
    return {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      role,
      text: String(payload || "")
    };
  }

  if (typeof payload === "string") {
    return {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      role,
      text: payload
    };
  }

  const blocks =
    Array.isArray(payload?.blocks)
      ? payload.blocks
      : [];

  const firstText =
    blocks.find(block => block?.type === "text")
      ?.content || "";

  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    role,
    text: firstText,
    topicId: payload?.topicId || null,
    topicTitle: payload?.topicTitle || "",
    blocks
  };
}

function loadBotConversation() {
  try {
    const saved = JSON.parse(localStorage.getItem(BOT_THREAD_KEY) || "null");
    if (Array.isArray(saved) && saved.length) {
      return saved.map(message =>
        message?.id === "greeting"
          ? { ...message, text: BOT_GREETING }
          : message
      );
    }
  } catch (error) {}

  return [{ id: "greeting", role: "bot", text: BOT_GREETING }];
}

function saveBotConversation(messages) {
  localStorage.setItem(BOT_THREAD_KEY, JSON.stringify(messages));
  window.NuIrisExperience?.record(messages);
}

function botFavoriteIdentityBlock(block) {
  if (!block) return null;

  return {
    type: String(block.type || ""),
    mediaType: String(block.mediaType || ""),
    resourceKind: String(block.resourceKind || ""),
    src: String(block.src || "").trim(),
    url: String(block.url || "").trim(),
    title: normalizeBotText(block.title || ""),
    description: normalizeBotText(block.description || ""),
    content: normalizeBotText(block.content || ""),
    country: normalizeBotText(block.country || ""),
    countries: Array.isArray(block.countries)
      ? block.countries.map(value => normalizeBotText(value)).filter(Boolean).sort()
      : [],
    market: normalizeBotText(block.market || ""),
    sections: Array.isArray(block.sections)
      ? block.sections.map(section => ({
          title: normalizeBotText(section?.title || ""),
          body: normalizeBotText(section?.body || "")
        }))
      : []
  };
}

function botFavoriteKey(message) {
  // NU APP · CARPETAS FAVORITAS DEL BOT V94
  const topicId = normalizeBotText(message?.topicId || "");
  if (topicId) return `bot-topic:${topicId}`;

  const blocks = Array.isArray(message?.blocks)
    ? message.blocks.map(botFavoriteIdentityBlock).filter(Boolean)
    : [];

  return JSON.stringify({
    topicId,
    text: normalizeBotText(botMessagePlainText(message)),
    blocks
  });
}

function isValidSavedBotResponse(item) {
  if (!item || typeof item !== "object") return false;

  const hasText = Boolean(String(item.text || "").trim());
  const hasBlocks = Array.isArray(item.blocks) && item.blocks.some(Boolean);
  return hasText || hasBlocks;
}

function isBotResponseSaveable(message) {
  if (!message || typeof message !== "object") return false;

  const blocks = Array.isArray(message.blocks) ? message.blocks.filter(Boolean) : [];
  const hasResource = blocks.some(block => ["document", "link", "media", "ficha", "ficha-folder"].includes(block?.type));
  const hasTopic = Boolean(message.topicId);
  const plainText = normalizeBotText(botMessagePlainText(message));

  const isNoResult =
    plainText.includes("no encontre todavia contenido cargado") ||
    plainText.includes("no encontre contenido cargado") ||
    plainText.includes("no hay contenido para guardar") ||
    plainText.includes("no se pudo cargar") ||
    plainText.includes("ocurrio un error");

  if (isNoResult) return false;
  return hasResource || hasTopic || Boolean(plainText);
}

function canonicalSavedBotResponse(item) {
  if (!isValidSavedBotResponse(item)) return null;

  const blocks = Array.isArray(item.blocks) ? item.blocks.filter(Boolean) : [];
  const normalized = {
    id: String(item.id || `saved-${Date.now()}-${Math.random().toString(16).slice(2)}`),
    topicId: item.topicId || null,
    topicTitle: item.topicTitle || "",
    text: String(item.text || botMessagePlainText({ blocks }) || ""),
    blocks,
    savedAt: Number(item.savedAt || Date.now())
  };

  if (!isBotResponseSaveable(normalized)) return null;

  normalized.favoriteKey = botFavoriteKey(normalized);
  return normalized;
}

function normalizeSavedBotResponses(saved) {
  const byKey = new Map();

  (Array.isArray(saved) ? saved : []).forEach(item => {
    const normalized = canonicalSavedBotResponse(item);
    if (!normalized) return;

    const existing = byKey.get(normalized.favoriteKey);
    if (!existing || normalized.savedAt >= existing.savedAt) {
      byKey.set(normalized.favoriteKey, normalized);
    }
  });

  return [...byKey.values()];
}

function persistSavedBotResponses(items) {
  const normalized = normalizeSavedBotResponses(items);
  localStorage.setItem(BOT_SAVED_KEY, JSON.stringify(normalized));
  return normalized;
}

function getSavedBotResponses() {
  try {
    const raw = JSON.parse(localStorage.getItem(BOT_SAVED_KEY) || "[]");
    const normalized = normalizeSavedBotResponses(raw);

    // Autolimpieza: migra formatos viejos, elimina registros inválidos y
    // conserva una sola copia de cada respuesta/recurso guardado.
    if (JSON.stringify(raw) !== JSON.stringify(normalized)) {
      localStorage.setItem(BOT_SAVED_KEY, JSON.stringify(normalized));
    }

    return normalized;
  } catch (error) {
    console.warn("No se pudieron leer los guardados del Bot.", error);
    return [];
  }
}

function isBotResponseSaved(message) {
  const favoriteKey = botFavoriteKey(message);
  return getSavedBotResponses().some(item => item.favoriteKey === favoriteKey);
}

function botMessagePlainText(message) {
  if (!message) return "";

  const chunks = [];

  if (!message.blocks?.length && message.text) {
    chunks.push(message.text);
  }

  (message.blocks || []).forEach(block => {
    if (!block) return;

    if (block.type === "text" && block.content) {
      chunks.push(block.content);
      return;
    }

    if (block.type === "document") {
      if (block.title) chunks.push(block.title);

      (block.sections || []).forEach(section => {
        const title = section?.title ? `${section.title}\n` : "";
        const body = section?.body || "";
        if (title || body) chunks.push(`${title}${body}`.trim());
      });

      return;
    }

    if (block.type === "link") {
      const title = block.title || "Enlace";
      const url = block.url || "";
      chunks.push(`${title}${url ? `\n${url}` : ""}`);
      return;
    }

    if (block.type === "ficha") {
      chunks.push(`${block.title || "Ficha técnica"}\n${new URL(block.url, location.href).href}`);
      return;
    }

    if (block.type === "ficha-folder") {
      (block.items || []).forEach(item => {
        if (item?.url) chunks.push(`${item.title || "Ficha técnica"} (${item.languageLabel || "otro idioma"})\n${new URL(item.url, location.href).href}`);
      });
      return;
    }

    if (block.type === "media" && block.title) {
      chunks.push(block.title);
    }
  });

  return chunks.filter(Boolean).join("\n\n");
}

function toggleBotResponseSaved(message) {
  if (!isBotResponseSaveable(message)) {
    toast("Esta respuesta no contiene un recurso para guardar.", { type: "info" });
    return;
  }

  const saved = getSavedBotResponses();
  const favoriteKey = botFavoriteKey(message);
  const alreadySaved = saved.some(item => item.favoriteKey === favoriteKey);

  try {
    if (alreadySaved) {
      const next = saved.filter(item => item.favoriteKey !== favoriteKey);
      persistSavedBotResponses(next);
      toast("Respuesta quitada de guardados.", { type: "info" });
    } else {
      const draft = canonicalSavedBotResponse({
        id: message.id,
        topicId: message.topicId || null,
        topicTitle: message.topicTitle || "",
        text: botMessagePlainText(message),
        blocks: message.blocks || [],
        savedAt: Date.now()
      });

      if (!draft) {
        toast("No hay contenido para guardar.", { type: "info" });
        return;
      }

      const next = persistSavedBotResponses([...saved, draft]);
      const persisted = next.some(item => item.favoriteKey === favoriteKey);

      if (!persisted) {
        throw new Error("El guardado no quedó persistido.");
      }

      toast("Respuesta guardada.", { type: "success" });
      if (navigator.vibrate) navigator.vibrate(10);
    }
  } catch (error) {
    console.warn("No se pudo actualizar el guardado del Bot.", error);
    toast("No se pudo guardar. Probá nuevamente.", { type: "info" });
  }

  renderBotConversation({ scroll: true });
}

async function copyBotResponse(text, button) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }

    if (button) {
      const original = button.innerHTML;
      button.classList.add("is-copied");
      button.innerHTML = `${ICONS.check}<span>Copiado</span>`;
      clearTimeout(button._copyResetTimer);
      button._copyResetTimer = setTimeout(() => {
        button.classList.remove("is-copied");
        button.innerHTML = original;
      }, 1400);
    } else {
      toast("Respuesta copiada.", { type: "success" });
    }

    if (navigator.vibrate) navigator.vibrate(8);
  } catch (error) {
    toast("No se pudo copiar la respuesta.", { type: "error" });
  }
}

function scrollBotToEnd(behavior = "smooth") {
  const thread = document.getElementById("botThread");
  if (!thread) return;

  const commit = currentBehavior => {
    thread.scrollTo({ top: thread.scrollHeight, behavior: currentBehavior });
  };

  requestAnimationFrame(() => {
    commit(behavior);
    // Las tarjetas del Bot pueden cambiar de alto al montar recursos.
    // Un segundo ajuste evita quedar "cortado" antes de la última respuesta.
    window.setTimeout(() => commit("auto"), 90);
  });
}

function botResourceRoutineDay(block) {
  const match = String(block?.src || "").match(/(?:^|\/)D(\d{2})_/i);
  if (!match) return null;

  const day = Number(match[1]);
  return days[day] ? day : null;
}

function botResourceKindLabel(block) {
  if (block.type === "ficha") return "Ficha técnica";
  if (block.type === "document") return "Documento";
  if (block.resourceKind === "ficha-tecnica") return "Ficha técnica";
  if (block.type === "download-image") return "Guía visual";
  if (block.type === "media") {
    return block.mediaType === "video" ? "Video" : "Imagen";
  }
  if (block.resourceKind === "video") return "Video";
  return "Enlace";
}

function openBotDocument(documentBlock) {
  document.querySelector(".bot-document-layer")?.remove();

  const layer = document.createElement("div");
  layer.className = "bot-document-layer";

  // Centra el documento dentro del viewport y conserva margen seguro.
  layer.style.alignItems = "center";
  layer.style.justifyContent = "center";
  layer.style.paddingTop = "18px";
  layer.style.paddingLeft = "14px";
  layer.style.paddingRight = "14px";
  layer.style.paddingBottom = "18px";
  layer.style.boxSizing = "border-box";

  const backdrop = document.createElement("button");
  backdrop.type = "button";
  backdrop.className = "bot-document-backdrop";
  backdrop.setAttribute("aria-label", "Cerrar documento");

  const sheet = document.createElement("section");
  sheet.className = "bot-document-sheet";
  sheet.style.borderRadius = "26px";
  sheet.style.maxHeight = "min(78dvh, 680px)";
  sheet.setAttribute("role", "dialog");
  sheet.setAttribute("aria-modal", "true");
  sheet.setAttribute("aria-label", documentBlock.title || "Documento");

  const grabber = document.createElement("div");
  grabber.className = "bot-document-grabber";
  grabber.setAttribute("aria-hidden", "true");

  const header = document.createElement("header");
  header.className = "bot-document-header";

  const heading = document.createElement("div");

  const kicker = document.createElement("small");
  kicker.textContent = documentBlock.kicker || "DOCUMENTO";

  const title = document.createElement("h2");
  title.textContent = documentBlock.title || "Guía";

  heading.append(kicker, title);

  if (documentBlock.description) {
    const description = document.createElement("p");
    description.textContent = documentBlock.description;
    heading.appendChild(description);
  }

  const close = document.createElement("button");
  close.type = "button";
  close.className = "bot-document-close";
  close.setAttribute("aria-label", "Cerrar");
  close.innerHTML = ICONS.close;

  header.append(heading, close);

  const body = document.createElement("div");
  body.className = "bot-document-body";

  const documentSections = Array.isArray(documentBlock.sections)
    ? documentBlock.sections
    : [];

  documentSections.forEach(section => {
    if (documentBlock.collapsible) {
      const details = document.createElement("details");
      details.className = "bot-document-answer";

      const summary = document.createElement("summary");
      summary.className = "bot-document-answer-summary";

      const summaryCopy = document.createElement("span");
      summaryCopy.className = "bot-document-answer-heading";

      if (section.category) {
        const category = document.createElement("small");
        category.className = "bot-document-answer-category";
        category.textContent = section.category;
        summaryCopy.appendChild(category);
      }

      const answerTitle = document.createElement("strong");
      answerTitle.textContent = section.title || "Respuesta";
      summaryCopy.appendChild(answerTitle);

      const chevron = document.createElement("span");
      chevron.className = "bot-document-answer-chevron";
      chevron.setAttribute("aria-hidden", "true");
      chevron.textContent = "›";

      summary.append(summaryCopy, chevron);
      details.appendChild(summary);

      const content = document.createElement("div");
      content.className = "bot-document-answer-content";

      if (section.body) {
        const answerBody = document.createElement("p");
        answerBody.className = "bot-document-answer-body";
        answerBody.textContent = section.body;
        content.appendChild(answerBody);
      }

      if (section.note) {
        const note = document.createElement("div");
        note.className = "bot-document-answer-note";

        const noteLabel = document.createElement("strong");
        noteLabel.textContent = "Recordatorio";

        const noteText = document.createElement("span");
        noteText.textContent = section.note;

        note.append(noteLabel, noteText);
        content.appendChild(note);
      }

      if (section.copyable && section.body) {
        const copyButton = document.createElement("button");
        copyButton.type = "button";
        copyButton.className = "bot-document-copy-button";
        copyButton.innerHTML = "<span>Copiar respuesta</span>";

        copyButton.onclick = () => {
          copyBotResponse(
            section.copyText || section.body,
            copyButton
          );
        };

        content.appendChild(copyButton);
      }

      details.appendChild(content);
      body.appendChild(details);
      return;
    }

    const sectionEl = document.createElement("article");
    sectionEl.className = "bot-document-section";

    if (section.title) {
      const h3 = document.createElement("h3");
      h3.textContent = section.title;
      sectionEl.appendChild(h3);
    }

    if (section.body) {
      const p = document.createElement("p");
      p.textContent = section.body;
      sectionEl.appendChild(p);
    }

    body.appendChild(sectionEl);
  });

  if (Array.isArray(documentBlock.actions) && documentBlock.actions.length) {
    const actions = document.createElement("div");
    actions.className = "bot-document-actions";

    documentBlock.actions.forEach(action => {
      if (!action?.url) return;

      const link = document.createElement("a");
      link.className = "bot-document-action";
      link.href = action.url;
      if (action.download) {
        link.download = action.filename || action.title || "descarga";
      } else {
        link.target = "_blank";
      }
      link.rel = "noopener noreferrer";

      const copy = document.createElement("span");

      const actionTitle = document.createElement("strong");
      actionTitle.textContent = action.title || "Abrir recurso";
      copy.appendChild(actionTitle);

      if (action.description) {
        const actionDescription = document.createElement("small");
        actionDescription.textContent = action.description;
        copy.appendChild(actionDescription);
      }

      const arrow = document.createElement("span");
      arrow.className = "bot-document-action-arrow";
      arrow.innerHTML = ICONS.arrow;

      link.append(copy, arrow);
      actions.appendChild(link);
    });

    body.appendChild(actions);
  }

  if (Array.isArray(documentBlock.items) && documentBlock.items.length) {
    const gallery = document.createElement("button");
    gallery.type = "button";
    gallery.className = "bot-document-gallery";

    const preview = document.createElement("span");
    preview.className = "bot-document-gallery-preview";

    documentBlock.items.slice(0, 3).forEach(item => {
      const image = document.createElement("img");
      image.src = item.src;
      image.alt = item.label || "";
      image.loading = "lazy";
      preview.appendChild(image);
    });

    const galleryCopy = document.createElement("span");
    galleryCopy.className = "bot-document-gallery-copy";

    const galleryKind = document.createElement("small");
    galleryKind.textContent = documentBlock.galleryKicker || "GALERÍA";

    const galleryTitle = document.createElement("strong");
    galleryTitle.textContent =
      documentBlock.galleryTitle || "Ver imágenes";

    galleryCopy.append(galleryKind, galleryTitle);

    const arrow = document.createElement("span");
    arrow.className = "bot-document-action-arrow";
    arrow.innerHTML = ICONS.arrow;

    gallery.append(preview, galleryCopy, arrow);

    gallery.onclick = () => {
      const media = documentBlock.items.map(item => ({
        src: item.src,
        label: item.label || "Cuestionario",
        mediaType: item.mediaType || "image",
        poster: item.poster || null,
        shareable: item.shareable !== false,
        favorite: false
      }));

      cleanup();
      openMediaPreview(media, 0, selectedDay);
    };

    body.appendChild(gallery);
  }

  sheet.append(grabber, header, body);
  layer.append(backdrop, sheet);
  document.body.appendChild(layer);
  document.body.classList.add("bot-document-open");

  const cleanup = () => {
    document.body.classList.remove("bot-document-open");
    layer.remove();
    document.removeEventListener("keydown", onKeyDown);
  };

  const onKeyDown = event => {
    if (event.key === "Escape") cleanup();
  };

  backdrop.onclick = cleanup;
  close.onclick = cleanup;
  document.addEventListener("keydown", onKeyDown);

  requestAnimationFrame(() => {
    close.focus({ preventScroll: true });
  });
}


async function downloadOpportunityImages(items, onProgress) {
  const files = [];

  for (let index = 0; index < items.length; index += 1) {
    const item = items[index];
    if (typeof onProgress === "function") {
      onProgress("Preparando " + (index + 1) + " de " + items.length + "…");
    }
    const response = await fetch(item.src, { credentials: "same-origin" });
    if (!response.ok) throw new Error("No se pudo cargar la imagen " + (index + 1));
    const blob = await response.blob();
    const filename = item.filename || String(item.src || "").split("/").pop() ||
      (String(index + 1).padStart(2, "0") + "-imagen.jpg");
    files.push({ blob, filename });
  }

  for (let index = 0; index < files.length; index += 1) {
    if (typeof onProgress === "function") {
      onProgress("Descargando " + (index + 1) + " de " + files.length + "…");
    }
    const file = files[index];
    const url = URL.createObjectURL(file.blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.filename;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    if (index < files.length - 1) {
      await new Promise(resolve => window.setTimeout(resolve, 450));
    }
  }
}


function openOpportunityPreview(items, options = {}) {
  const slides = Array.isArray(items) ? items.filter(item => item && item.src) : [];
  if (!slides.length) return;
  document.querySelector(".opportunity-preview-layer")?.remove();

  const layer = document.createElement("div");
  layer.className = "bot-document-layer opportunity-preview-layer";
  Object.assign(layer.style, {
    position: "fixed",
    inset: "0",
    zIndex: "10050",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxSizing: "border-box",
    padding: "16px",
    background: "rgba(37, 48, 54, 0.24)"
  });

  const backdrop = document.createElement("button");
  backdrop.type = "button";
  backdrop.setAttribute("aria-label", "Cerrar previsualización");
  Object.assign(backdrop.style, {
    position: "absolute",
    inset: "0",
    border: "0",
    background: "transparent",
    cursor: "default"
  });

  const sheet = document.createElement("section");
  sheet.setAttribute("role", "dialog");
  sheet.setAttribute("aria-modal", "true");
  sheet.setAttribute("aria-label", options.title ? "Previsualización: " + options.title : "Previsualización de oportunidad de negocio");
  Object.assign(sheet.style, {
    position: "relative",
    zIndex: "1",
    display: "flex",
    flexDirection: "column",
    alignItems: "stretch",
    width: "min(100%, 440px)",
    maxHeight: "min(88dvh, 780px)",
    overflow: "auto",
    boxSizing: "border-box",
    padding: "18px",
    gap: "14px",
    borderRadius: "24px",
    background: "#ffffff",
    boxShadow: "0 18px 48px rgba(28, 42, 49, 0.16)"
  });

  const header = document.createElement("div");
  Object.assign(header.style, {
    display: "flex",
    justifyContent: "flex-end",
    minHeight: "28px"
  });

  const close = document.createElement("button");
  close.type = "button";
  close.setAttribute("aria-label", "Cerrar");
  close.innerHTML = ICONS.close;
  Object.assign(close.style, {
    display: "grid",
    placeItems: "center",
    width: "36px",
    height: "36px",
    margin: "-5px -5px 0 0",
    border: "0",
    borderRadius: "50%",
    background: "#f3f6f6",
    color: "#33444b",
    cursor: "pointer"
  });
  header.appendChild(close);

  const frame = document.createElement("div");
  Object.assign(frame.style, {
    position: "relative",
    display: "grid",
    placeItems: "center",
    width: "100%",
    minHeight: "180px",
    maxHeight: "min(54dvh, 590px)",
    overflow: "hidden",
    borderRadius: "16px",
    background: "#f5f7f7"
  });

  const image = document.createElement("img");
  image.alt = "";
  image.draggable = false;
  Object.assign(image.style, {
    display: "block",
    width: "100%",
    height: "100%",
    maxHeight: "min(54dvh, 590px)",
    objectFit: "contain",
    userSelect: "none"
  });
  frame.appendChild(image);

  const controls = document.createElement("div");
  Object.assign(controls.style, {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "22px",
    minHeight: "38px"
  });

  const makeArrow = (label, glyph) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", label);
    button.textContent = glyph;
    Object.assign(button.style, {
      display: "grid",
      placeItems: "center",
      width: "38px",
      height: "38px",
      border: "1px solid #e5ebeb",
      borderRadius: "50%",
      background: "#ffffff",
      color: "#36535d",
      fontSize: "24px",
      lineHeight: "1",
      cursor: "pointer"
    });
    return button;
  };

  const previous = makeArrow("Imagen anterior", "‹");
  const counter = document.createElement("span");
  counter.setAttribute("aria-live", "polite");
  Object.assign(counter.style, {
    minWidth: "56px",
    textAlign: "center",
    color: "#4b5d62",
    fontSize: "14px",
    fontWeight: "600"
  });
  const next = makeArrow("Imagen siguiente", "›");
  controls.append(previous, counter, next);
  controls.hidden = slides.length === 1;

  const download = document.createElement("button");
  download.type = "button";
  download.textContent = options.downloadLabel || (slides.length === 1 ? "Descargar imagen" : "Descargar las " + slides.length + " imágenes");
  Object.assign(download.style, {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    minHeight: "50px",
    marginTop: "2px",
    padding: "12px 16px",
    border: "0",
    borderRadius: "14px",
    background: "#82b9c8",
    color: "#ffffff",
    font: "inherit",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer"
  });

  sheet.append(header, frame, controls, download);
  layer.append(backdrop, sheet);
  document.body.appendChild(layer);
  document.body.classList.add("bot-document-open");

  let current = 0;
  let touchStartX = null;
  const render = () => {
    const item = slides[current];
    image.src = item.src;
    image.alt = item.label || ("Imagen " + (current + 1));
    counter.textContent = (current + 1) + " de " + slides.length;
    previous.disabled = current === 0;
    next.disabled = current === slides.length - 1;
    previous.style.opacity = previous.disabled ? "0.42" : "1";
    next.style.opacity = next.disabled ? "0.42" : "1";
    if (slides[current + 1]) {
      const preload = new Image();
      preload.src = slides[current + 1].src;
    }
  };
  const move = delta => {
    const target = current + delta;
    if (target < 0 || target >= slides.length) return;
    current = target;
    render();
  };

  const cleanup = () => {
    document.body.classList.remove("bot-document-open");
    layer.remove();
    document.removeEventListener("keydown", onKeyDown);
  };
  const onKeyDown = event => {
    if (event.key === "Escape") cleanup();
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  };

  previous.onclick = () => move(-1);
  next.onclick = () => move(1);
  backdrop.onclick = cleanup;
  close.onclick = cleanup;
  frame.addEventListener("touchstart", event => {
    touchStartX = event.changedTouches[0]?.clientX ?? null;
  }, { passive: true });
  frame.addEventListener("touchend", event => {
    const endX = event.changedTouches[0]?.clientX;
    if (touchStartX === null || endX === undefined) return;
    const distance = endX - touchStartX;
    if (Math.abs(distance) > 40) move(distance < 0 ? 1 : -1);
    touchStartX = null;
  }, { passive: true });
  download.onclick = async () => {
    const original = download.textContent;
    download.disabled = true;
    download.style.opacity = "0.72";
    try {
      await downloadOpportunityImages(slides, status => {
        download.textContent = status;
      });
      download.textContent = slides.length === 1 ? "¡Listo! Imagen descargada" : "¡Listo! Se descargaron las imágenes";
      if (typeof toast === "function") {
        toast(slides.length === 1 ? "Se inició la descarga de la imagen." : "Se inició la descarga de " + slides.length + " imágenes en orden.", { type: "success" });
      }
      await new Promise(resolve => window.setTimeout(resolve, 1400));
    } catch (error) {
      console.warn("No se pudo descargar el material de Iris.", error);
      if (typeof toast === "function") {
        toast(slides.length === 1 ? "No se pudo descargar la imagen. Probá nuevamente." : "No se pudieron descargar todas las imágenes. Probá nuevamente.", { type: "error" });
      }
    } finally {
      download.disabled = false;
      download.textContent = original;
      download.style.opacity = "1";
    }
  };
  document.addEventListener("keydown", onKeyDown);
  render();
  requestAnimationFrame(() => close.focus({ preventScroll: true }));
}

function createBotResourceCard(block) {
  if (!block) return null;

  if (block.type === "link" && block.resourceKind === "video" && window.NuIrisExperience) {
    return window.NuIrisExperience.videoCard(block);
  }

  if (block.type === "content-link") {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "bot-resource-card bot-resource-document";
    const icon = document.createElement("span");
    icon.className = "bot-resource-icon";
    icon.innerHTML = ICONS.folder;
    const copy = document.createElement("span");
    copy.className = "bot-resource-copy";
    copy.append(
      Object.assign(document.createElement("small"), {textContent:"CONTENIDO"}),
      Object.assign(document.createElement("strong"), {textContent:block.title || "Abrir guía"})
    );
    const arrow = document.createElement("span");
    arrow.className = "bot-resource-arrow"; arrow.innerHTML = ICONS.arrow;
    card.append(icon, copy, arrow);
    card.onclick = () => window.NuProductGuides?.open(block.guideId, "iris");
    return card;
  }

  if (block.type === "ficha") {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "bot-resource-card bot-resource-document";
    const icon = document.createElement("span");
    icon.className = "bot-resource-icon";
    icon.innerHTML = ICONS.folder;
    const copy = document.createElement("span");
    copy.className = "bot-resource-copy";
    const kind = document.createElement("small");
    kind.textContent = "FICHA TÉCNICA";
    const title = document.createElement("strong");
    title.textContent = block.title || "Ver ficha";
    copy.append(kind, title);
    if (block.description) {
      const description = document.createElement("span");
      description.textContent = block.description;
      copy.append(description);
    }
    const arrow = document.createElement("span");
    arrow.className = "bot-resource-arrow";
    arrow.innerHTML = ICONS.arrow;
    card.append(icon, copy, arrow);
    card.onclick = () => window.IrisFichaViewer?.open(block);
    return card;
  }

  if (block.type === "ficha-folder") {
    const folder = document.createElement("details");
    folder.className = "bot-ficha-folder";
    const summary = document.createElement("summary");
    summary.className = "bot-resource-card";
    const icon = document.createElement("span");
    icon.className = "bot-resource-icon";
    icon.innerHTML = ICONS.folder;
    const copy = document.createElement("span");
    copy.className = "bot-resource-copy";
    const title = document.createElement("strong");
    title.textContent = block.title || "Otros idiomas";
    copy.append(title);
    if (block.description) {
      const description = document.createElement("span");
      description.textContent = block.description;
      copy.append(description);
    }
    const arrow = document.createElement("span");
    arrow.className = "bot-resource-arrow";
    arrow.textContent = "⌄";
    summary.append(icon, copy, arrow);
    const items = document.createElement("div");
    items.className = "bot-ficha-folder-items";
    (block.items || []).forEach(item => {
      const card = createBotResourceCard(item);
      if (card) items.append(card);
    });
    folder.append(summary, items);
    return folder;
  }

  if (block.type === "opportunity-gallery") {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "bot-resource-card bot-resource-document";
    button.setAttribute("aria-label", "Ver material de oportunidad de negocio");

    const icon = document.createElement("span");
    icon.className = "bot-resource-icon";
    icon.innerHTML = ICONS.folder;

    const copy = document.createElement("span");
    copy.className = "bot-resource-copy";

    const kind = document.createElement("small");
    kind.textContent = "PRESENTACIÓN";

    const title = document.createElement("strong");
    title.textContent = block.title || "Ver material";

    copy.append(kind, title);

    const arrow = document.createElement("span");
    arrow.className = "bot-resource-arrow";
    arrow.innerHTML = ICONS.arrow;

    button.append(icon, copy, arrow);
    button.onclick = () => openOpportunityPreview(block.items || []);
    return button;
  }


  if (block.type === "link") {
    if (block.resourceKind === "ficha-tecnica" && block.url?.includes("doc=")) {
      const pdf = new URL(block.url, location.href).searchParams.get("doc");
      if (pdf?.startsWith("/assets/iris/fichas-tecnicas/") && pdf.endsWith(".pdf")) {
        return createBotResourceCard({ type: "ficha", title: block.title, description: block.description, url: pdf });
      }
    }
    if (block.resourceKind === "ficha-tecnica" && block.url?.startsWith("/fichas-tecnicas.html")) {
      const prompt = document.createElement("button");
      prompt.type = "button";
      prompt.className = "bot-resource-card bot-resource-document";
      prompt.textContent = "Escribí el nombre del producto para ver su ficha";
      prompt.onclick = () => document.getElementById("botInput")?.focus();
      return prompt;
    }
    const card = document.createElement("a");
    card.className = "bot-resource-card bot-resource-link";
    card.href = block.url || "#";
    if (block.resourceKind !== "ficha-tecnica") card.target = "_blank";
    card.rel = "noopener noreferrer";

    const icon = document.createElement("span");
    icon.className = "bot-resource-icon";
    icon.innerHTML =
      block.resourceKind === "video"
        ? ICONS.play
        : ICONS.arrow;

    const copy = document.createElement("span");
    copy.className = "bot-resource-copy";

    const kind = document.createElement("small");
    kind.textContent = botResourceKindLabel(block);

    const title = document.createElement("strong");
    title.textContent = block.title || "Abrir recurso";

    copy.append(kind, title);

    if (block.description) {
      const description = document.createElement("span");
      description.textContent = block.description;
      copy.appendChild(description);
    }

    const arrow = document.createElement("span");
    arrow.className = "bot-resource-arrow";
    arrow.innerHTML = ICONS.arrow;

    card.append(icon, copy, arrow);
    return card;
  }

  if (block.type === "document" && block.kicker === "OPORTUNIDAD DE NEGOCIO" && block.galleryTitle && Array.isArray(block.items) && block.items.length) {
      const gallery = document.createElement("section");
      gallery.className = "bot-opportunity-gallery";
      gallery.setAttribute("role", "region"); gallery.setAttribute("aria-label", block.galleryTitle);
      gallery.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:12px;width:100%;max-width:320px;margin:12px auto;padding:10px;border:1px solid #e8e4df;border-radius:16px;background:#fff;box-sizing:border-box";
      const kicker=document.createElement("small"); kicker.textContent=block.galleryKicker||"IMÁGENES"; kicker.style.cssText="display:block;font-size:11px;font-weight:700;letter-spacing:.12em;color:#8b6a42;margin-bottom:5px";
      const heading=document.createElement("strong"); heading.textContent=block.galleryTitle; heading.style.cssText="display:block;font-size:16px;margin-bottom:12px;color:#222";
      const stage=document.createElement("div"); stage.style.cssText="position:relative;width:100%;max-width:240px;height:220px;margin:0 auto;background:#f5f2ee;border-radius:12px;overflow:hidden;touch-action:pan-y;user-select:none";
      const image=document.createElement("img"); image.alt=""; image.loading="lazy"; image.style.cssText="display:block;width:100%;height:100%;object-fit:contain"; stage.appendChild(image);
      const makeNav=(txt,side)=>{const b=document.createElement("button");b.type="button";b.textContent=txt;b.setAttribute("aria-label",side==="left"?"Imagen anterior":"Imagen siguiente");b.style.cssText="position:absolute;top:50%;"+side+":6px;transform:translateY(-50%);width:48px;height:48px;border:0;border-radius:50%;background:rgba(35,31,28,.78);color:#fff;font-size:32px;line-height:1;box-shadow:0 2px 12px #0004;cursor:pointer";return b};
      const prev=makeNav("‹","left"), next=makeNav("›","right"); stage.append(prev,next);
      const caption=document.createElement("div"); caption.style.cssText="display:flex;justify-content:space-between;gap:12px;align-items:center;margin:10px 2px 12px;color:#333";
      const label=document.createElement("span"), count=document.createElement("small"); label.style.cssText="font-size:13px;line-height:1.35";count.style.cssText="flex:none;color:#777;font-variant-numeric:tabular-nums";caption.append(label,count);
      let current=0; const show=i=>{current=(i+block.items.length)%block.items.length;const item=block.items[current];const nextItem=block.items[(current+1)%block.items.length];if(nextItem&&nextItem.src){const preloader=new Image();preloader.src=nextItem.src;}image.src=item.src;image.alt=item.label||("Imagen "+(current+1));label.textContent=(item.label||("Imagen "+(current+1))).replace(/^\d+\s+de\s+\d+\s*[·-]\s*/,"");count.textContent=(current+1)+" / "+block.items.length};
      prev.addEventListener("click",()=>show(current-1));next.addEventListener("click",()=>show(current+1));
      let pointerX=null;stage.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;pointerX=e.clientX;stage.setPointerCapture(e.pointerId)},{passive:true});stage.addEventListener("pointerup",e=>{if(pointerX===null)return;const dx=e.clientX-pointerX;pointerX=null;if(Math.abs(dx)>32)show(current+(dx<0?1:-1))},{passive:true});stage.addEventListener("pointercancel",()=>{pointerX=null});
      const download=document.createElement("button");download.type="button";download.textContent="Descargar todo";download.style.cssText="width:100%;min-height:44px;border:0;border-radius:12px;background:#d96b3b;color:#fff;font-weight:700;font-size:14px;cursor:pointer";
      download.addEventListener("click",async()=>{download.disabled=true;download.textContent="Preparando descarga…";try{
        const files=await Promise.all(block.items.map(async(item,i)=>{const r=await fetch(item.src);if(!r.ok)throw Error("Descarga fallida: "+item.src);const data=new Uint8Array(await r.arrayBuffer());return{name:(item.src.split("?")[0].split("/").pop()||("imagen-"+(i+1)+".jpg")),data}}));
        const crc32=data=>{let c=0xffffffff;for(const b of data){c^=b;for(let k=0;k<8;k++)c=(c>>>1)^(c&1?0xedb88320:0)}return(c^0xffffffff)>>>0};const enc=new TextEncoder(),local=[],central=[];let offset=0;
        for(const f of files){const n=enc.encode(f.name),crc=crc32(f.data),h=new Uint8Array(30+n.length),v=new DataView(h.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint32(14,crc,true);v.setUint32(18,f.data.length,true);v.setUint32(22,f.data.length,true);v.setUint16(26,n.length,true);h.set(n,30);local.push(h,f.data);
          const d=new Uint8Array(46+n.length),w=new DataView(d.buffer);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint32(16,crc,true);w.setUint32(20,f.data.length,true);w.setUint32(24,f.data.length,true);w.setUint16(28,n.length,true);w.setUint32(42,offset,true);d.set(n,46);central.push(d);offset+=h.length+f.data.length}
        const size=central.reduce((a,b)=>a+b.length,0),end=new Uint8Array(22),ev=new DataView(end.buffer);ev.setUint32(0,0x06054b50,true);ev.setUint16(8,files.length,true);ev.setUint16(10,files.length,true);ev.setUint32(12,size,true);ev.setUint32(16,offset,true);
        const url=URL.createObjectURL(new Blob([...local,...central,end],{type:"application/zip"})),a=document.createElement("a");a.href=url;a.download="oportunidad-de-negocio.zip";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);download.textContent="Descargar todo";
      }catch(err){console.error("No se pudo preparar la descarga",err);download.textContent="No se pudo descargar. Reintentá"}finally{download.disabled=false}});
      gallery.append(stage,download);show(0);return gallery;
    }
    if (block.type === "document") {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "bot-resource-card bot-resource-document";

    const icon = document.createElement("span");
    icon.className = "bot-resource-icon";
    icon.innerHTML = ICONS.folder;

    const copy = document.createElement("span");
    copy.className = "bot-resource-copy";

    const kind = document.createElement("small");
    kind.textContent = block.kicker || "Documento";

    const title = document.createElement("strong");
    title.textContent = block.title || "Abrir guía";

    copy.append(kind, title);

    if (block.description) {
      const description = document.createElement("span");
      description.textContent = block.description;
      copy.appendChild(description);
    }

    const arrow = document.createElement("span");
    arrow.className = "bot-resource-arrow";
    arrow.innerHTML = ICONS.arrow;

    card.append(icon, copy, arrow);
    card.onclick = () => openBotDocument(block);

    return card;
  }

  if (block.type === "media" || block.type === "download-image") {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "bot-resource-card bot-resource-media";

    const thumb = document.createElement("span");
    thumb.className = "bot-resource-thumb bot-resource-icon";

    if (block.mediaType === "video") {
      const play = document.createElement("span");
      play.className = "bot-resource-play";
      play.innerHTML = ICONS.play;
      thumb.appendChild(play);
    } else {
      const image = document.createElement("img");
      image.src = block.src;
      image.alt = "";
      image.loading = "lazy";
      thumb.appendChild(image);
    }

    const copy = document.createElement("span");
    copy.className = "bot-resource-copy";

    const kind = document.createElement("small");
    kind.textContent = botResourceKindLabel(block);

    const title = document.createElement("strong");
    title.textContent = block.title || "Abrir material";

    copy.append(kind, title);

    if (block.description) {
      const description = document.createElement("span");
      description.textContent = block.description;
      copy.appendChild(description);
    }

    const arrow = document.createElement("span");
    arrow.className = "bot-resource-arrow";
    arrow.innerHTML = ICONS.arrow;

    card.append(thumb, copy, arrow);

    card.onclick = () => {
      if (block.type === "download-image") {
        openOpportunityPreview(
          [{ src: block.src, label: block.title || "Guía de cancelación de pedidos", filename: block.filename }],
          { title: block.title || "Guía de cancelación de pedidos", downloadLabel: "Descargar imagen" }
        );
        return;
      }

      const sourceDay = botResourceRoutineDay(block);

      openMediaPreview(
        [
          {
            src: block.src,
            label: block.title || "Material",
            mediaType: block.mediaType,
            poster: block.poster || null,
            shareable: block.shareable !== false,
            // Favoritos sigue organizado por días de rutina. Un recurso del Bot
            // solo puede guardarse ahí si conocemos su día de origen real.
            favorite: block.favorite !== false && Boolean(sourceDay)
          }
        ],
        0,
        sourceDay || selectedDay
      );
    };

    return window.NuIrisExperience?.decorateMedia(card, block) || card;
  }

  return null;
}

function appendBotResponseContent(wrap, message) {
  let blocks =
    Array.isArray(message.blocks)
      ? message.blocks
      : [];

  // Older conversations may contain the former copies of migrated guides.
  // Display the current guide from Contenido when the old topic is opened.
  const migrated = window.NuProductGuideData?.[message.topicId];
  if (migrated && !blocks.some(block => block?.type === "content-link")) {
    blocks = [{type:"content-link", guideId:message.topicId, title:migrated.title}];
  }

  if (!blocks.length) {
    const bubble = document.createElement("div");
    bubble.className = `bubble ${message.role}`;
    bubble.textContent = message.text || "";
    wrap.appendChild(bubble);
    return;
  }

  const stack = document.createElement("div");
  stack.className = "bot-response-stack";

  blocks.forEach(block => {
    if (!block) return;

    if (block.type === "text") {
      const bubble = document.createElement("div");
      bubble.className = "bubble bot";
      bubble.textContent = block.content || "";
      stack.appendChild(bubble);
      return;
    }

    const card = createBotResourceCard(block);
    if (card) stack.appendChild(card);
  });

  wrap.appendChild(stack);
}

function renderBotConversation({ scroll = false } = {}) {
  const thread = document.getElementById("botThread");
  const card = document.querySelector(".bot-card");
  if (!thread || !card) return;

  const messages = loadBotConversation();
  const started = messages.some(message => message.role === "user");

  thread.innerHTML = "";

  messages.forEach(message => {
    if (message.id === "greeting" && started) return;

    if (message.id === "greeting" && !started) {
      if (window.NuIrisExperience) {
        thread.appendChild(window.NuIrisExperience.welcome());
      } else {
        const welcome = document.createElement("section");
        welcome.className = "bot-native-welcome";
        const title = document.createElement("h2");
        title.textContent = "Hola, ¿en qué te ayudo?";
        welcome.appendChild(title);
        thread.appendChild(welcome);
      }
      return;
    }

    const wrap = document.createElement("div");
    wrap.className = `bot-message bot-message-${message.role}`;

    if (message.role === "bot") {
      appendBotResponseContent(wrap, message);
    } else {
      const bubble = document.createElement("div");
      bubble.className = "bubble user";
      bubble.textContent = message.text || "";
      wrap.appendChild(bubble);
    }

    if (message.role === "bot" && message.id !== "greeting") {
      const actions = document.createElement("div");
      actions.className = "bot-message-actions";

      const copy = document.createElement("button");
      copy.type = "button";
      copy.className = "bot-message-action";
      copy.innerHTML = `${ICONS.copy}<span>Copiar</span>`;
      copy.setAttribute("aria-label", "Copiar respuesta");
      copy.title = "Copiar respuesta";
      copy.onclick = () =>
        copyBotResponse(
          botMessagePlainText(message),
          copy
        );

      actions.appendChild(copy);

      if (isBotResponseSaveable(message)) {
        const saved = isBotResponseSaved(message);
        const save = document.createElement("button");
        save.type = "button";
        save.className = `bot-message-action${saved ? " is-saved" : ""}`;
        save.innerHTML = `${saved ? ICONS.bookmarkFilled : ICONS.bookmark}<span>${saved ? "Guardado" : "Guardar"}</span>`;
        save.setAttribute("aria-label", saved ? "Quitar de guardados" : "Guardar respuesta");
        save.title = saved ? "Quitar de guardados" : "Guardar respuesta";
        save.onclick = () => toggleBotResponseSaved(message);
        actions.appendChild(save);
      }

      const bubble = wrap.querySelector(".bubble.bot");
      if (bubble) {
        const panel = document.createElement("div");
        panel.className = "iris-answer-panel";
        bubble.replaceWith(panel);
        panel.append(bubble, actions);
      } else {
        wrap.appendChild(actions);
      }
    }

    thread.appendChild(wrap);
  });

  card.classList.toggle("has-conversation", started);
  window.NuIrisExperience?.rendered(started);
  if (started) window.NuIrisExperience?.decorateThread(thread, messages);

  if (scroll) scrollBotToEnd("smooth");
}

function resetBotConversation({ focus = true } = {}) {
  localStorage.removeItem(BOT_THREAD_KEY);
  renderBotConversation({ scroll: false });
  if (focus) document.getElementById("botInput")?.focus({ preventScroll: true });
}

const BOT_COUNTRY_ALIASES = {
  "Argentina": ["argentina", "arg"],
  "México": ["mexico", "mex"],
  "España": ["espana", "esp"],
  "Europa": ["europa", "europeo", "europea"],
  "Chile": ["chile", "chi"],
  "Colombia": ["colombia", "col"],
  "Perú": ["peru", "per"],
  "Estados Unidos": [
    "estados unidos",
    "eeuu",
    "e e u u",
    "usa",
    "estados unidos de america"
  ],
  "Canadá": ["canada", "can"],
  "Uruguay": ["uruguay", "uru"],
  "Paraguay": ["paraguay", "par"],
  "Bolivia": ["bolivia", "bol"],
  "Ecuador": ["ecuador", "ecu"],
  "Costa Rica": ["costa rica"],
  "Panamá": ["panama", "pan"],
  "República Dominicana": [
    "republica dominicana",
    "dominicana",
    "rep dominicana",
    "rd"
  ]
};

const BOT_SEARCH_STOP_WORDS = new Set([
  "a",
  "al",
  "algo",
  "como",
  "con",
  "cual",
  "cuales",
  "de",
  "del",
  "donde",
  "el",
  "en",
  "es",
  "esta",
  "este",
  "la",
  "las",
  "lo",
  "los",
  "me",
  "mi",
  "mis",
  "necesito",
  "para",
  "por",
  "que",
  "quiero",
  "se",
  "un",
  "una",
  "ver"
]);

function escapeBotRegExp(value) {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getBotCountryAliases(country) {
  if (!country) return [];

  return [country, ...(BOT_COUNTRY_ALIASES[country] || [])]
    .map(normalizeBotText)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
}

function canonicalBotCountry(value) {
  const normalized = normalizeBotText(value);
  if (!normalized) return null;

  for (const country of Object.keys(BOT_COUNTRY_ALIASES)) {
    if (getBotCountryAliases(country).includes(normalized)) {
      return country;
    }
  }

  return null;
}

function detectBotCountry(query) {
  const normalized = normalizeBotText(query);
  if (!normalized) return null;

  const candidates = Object.keys(BOT_COUNTRY_ALIASES)
    .flatMap(country =>
      getBotCountryAliases(country).map(alias => ({ country, alias }))
    )
    .sort((a, b) => b.alias.length - a.alias.length);

  for (const candidate of candidates) {
    const pattern = new RegExp(
      `(^|\\s)${escapeBotRegExp(candidate.alias)}(?=\\s|$)`
    );

    if (pattern.test(normalized)) {
      return candidate.country;
    }
  }

  return null;
}

function removeBotCountryFromQuery(query, country) {
  let normalized = normalizeBotText(query);
  if (!country || !normalized) return normalized;

  getBotCountryAliases(country).forEach(alias => {
    const pattern = new RegExp(
      `(^|\\s)${escapeBotRegExp(alias)}(?=\\s|$)`,
      "g"
    );
    normalized = normalized.replace(pattern, " ");
  });

  return normalized.replace(/\s+/g, " ").trim();
}

function getBotProfileCountry() {
  const profile = getRoutineProfile();
  return canonicalBotCountry(profile?.country) || profile?.country || null;
}

function botItemCountries(item) {
  if (!item) return [];

  const values = [
    item.country,
    item.market,
    ...(Array.isArray(item.countries) ? item.countries : []),
    ...(Array.isArray(item.markets) ? item.markets : [])
  ];

  return [...new Set(
    values
      .map(value => canonicalBotCountry(value) || String(value || "").trim())
      .filter(Boolean)
  )];
}

function botItemMatchesCountry(item, country) {
  if (!country) return false;
  return botItemCountries(item).some(value =>
    normalizeBotText(value) === normalizeBotText(country)
  );
}

function botBlockSearchText(block) {
  if (!block) return "";

  const chunks = [
    block.type,
    block.mediaType,
    block.resourceKind,
    block.title,
    block.description,
    block.content,
    block.actionLabel,
    ...botItemCountries(block)
  ];

  if (block.type === "document") {
    chunks.push("documento", "guia", "archivo");
  }

  if (block.type === "link") {
    chunks.push("enlace", "link");
  }

  if (block.type === "media") {
    chunks.push(block.mediaType === "video" ? "video" : "imagen");
  }

  if (block.resourceKind === "video") {
    chunks.push("video");
  }

  (block.sections || []).forEach(section => {
    chunks.push(section?.title, section?.body);
  });

  return normalizeBotText(chunks.filter(Boolean).join(" "));
}

function botTopicIntentTerms(topic) {
  return [
    topic?.command,
    ...(Array.isArray(topic?.commands) ? topic.commands : []),
    ...(Array.isArray(topic?.aliases) ? topic.aliases : []),
    ...(Array.isArray(topic?.phrases) ? topic.phrases : [])
  ]
    .map(normalizeBotText)
    .filter(Boolean);
}

function findExactBotTopic(library, query) {
  const normalized = normalizeBotText(query);
  if (!normalized) return null;

  return (Array.isArray(library) ? library : []).find(topic =>
    botTopicIntentTerms(topic).includes(normalized)
  ) || null;
}

function botTopicSearchText(topic) {
  const chunks = [
    topic?.title,
    ...(topic?.keywords || []),
    ...botTopicIntentTerms(topic),
    ...botItemCountries(topic)
  ];

  (topic?.blocks || []).forEach(block => {
    chunks.push(botBlockSearchText(block));
  });

  return normalizeBotText(chunks.filter(Boolean).join(" "));
}

function getBotSearchTerms(query) {
  return normalizeBotText(query)
    .split(" ")
    .map(term => term.trim())
    .filter(term => term.length > 1 && !BOT_SEARCH_STOP_WORDS.has(term));
}

function botTextHasTerm(text, term) {
  if (!text || !term) return false;
  if (text.includes(term)) return true;

  // Permite pequeñas variaciones naturales: presentacion/presentaciones,
  // comision/comisiones, asesorar/asesoria, etc.
  if (term.length >= 5) {
    const prefix = term.slice(0, Math.min(6, term.length));
    return text.includes(prefix);
  }

  return false;
}

function filterBotBlocksForCountry(blocks, explicitCountry, profileCountry) {
  const source = Array.isArray(blocks) ? blocks : [];

  if (explicitCountry) {
    const matching = source.filter(block => botItemMatchesCountry(block, explicitCountry));
    const generic = source.filter(block => botItemCountries(block).length === 0);

    // Si existen recursos etiquetados para el mercado pedido, mostramos
    // esos recursos + contexto general, y ocultamos únicamente otros mercados.
    if (matching.length) {
      return source.filter(block =>
        botItemCountries(block).length === 0 ||
        botItemMatchesCountry(block, explicitCountry)
      );
    }

    // Mientras un tema todavía no tenga versiones por país cargadas,
    // conservamos su contenido general en vez de dejar la consulta vacía.
    return generic.length ? generic : source;
  }

  if (!profileCountry) return source;

  // Sin país escrito por la persona nunca filtramos. Solo subimos primero
  // los recursos de su mercado y mantenemos todos los demás disponibles.
  const generic = source.filter(block => botItemCountries(block).length === 0);
  const preferred = source.filter(block => botItemMatchesCountry(block, profileCountry));
  const others = source.filter(block =>
    botItemCountries(block).length > 0 &&
    !botItemMatchesCountry(block, profileCountry)
  );

  return [...generic, ...preferred, ...others];
}

function scoreBotTopic(topic, queryContext) {
  const {
    normalizedQuery,
    contentQuery,
    terms,
    explicitCountry,
    profileCountry
  } = queryContext;

  const title = normalizeBotText(topic?.title);
  const keywords = [
    ...(topic?.keywords || []),
    ...botTopicIntentTerms(topic)
  ].map(normalizeBotText).filter(Boolean);
  const searchable = botTopicSearchText(topic);
  const topicCountries = botItemCountries(topic);
  const matchingBlocks = (topic?.blocks || []).filter(block =>
    explicitCountry && botItemMatchesCountry(block, explicitCountry)
  );

  const hasExplicitMarketMatch =
    Boolean(explicitCountry) &&
    (botItemMatchesCountry(topic, explicitCountry) || matchingBlocks.length > 0);

  const hasAnyMarketMetadata =
    topicCountries.length > 0 ||
    (topic?.blocks || []).some(block => botItemCountries(block).length > 0);

  if (
    explicitCountry &&
    hasAnyMarketMetadata &&
    !hasExplicitMarketMatch &&
    topicCountries.length > 0
  ) {
    return null;
  }

  let score = 0;
  let matchedTerms = 0;

  if (contentQuery && title === contentQuery) score += 420;
  if (contentQuery && title.includes(contentQuery)) score += 180;

  keywords.forEach(keyword => {
    if (!contentQuery) return;
    if (keyword === contentQuery) score += 380;
    else if (keyword.includes(contentQuery) || contentQuery.includes(keyword)) score += 155;
  });

  if (contentQuery && searchable.includes(contentQuery)) {
    score += 90;
  }

  terms.forEach(term => {
    if (botTextHasTerm(searchable, term)) {
      matchedTerms += 1;
      score += 34;
    }

    if (botTextHasTerm(title, term)) score += 22;
    if (keywords.some(keyword => botTextHasTerm(keyword, term))) score += 20;
  });

  if (!terms.length && explicitCountry && !hasExplicitMarketMatch) {
    return null;
  }

  if (terms.length) {
    const requiredMatches = terms.length === 1
      ? 1
      : Math.ceil(terms.length * 0.6);

    if (matchedTerms < requiredMatches) {
      return null;
    }

    score += Math.round((matchedTerms / terms.length) * 80);
  } else if (!explicitCountry && normalizedQuery) {
    return null;
  }

  if (explicitCountry) {
    if (hasExplicitMarketMatch) score += 520;
    else if (!hasAnyMarketMetadata) score += 8;
  } else if (profileCountry) {
    if (
      botItemMatchesCountry(topic, profileCountry) ||
      (topic?.blocks || []).some(block => botItemMatchesCountry(block, profileCountry))
    ) {
      score += 45;
    }
  }

  return {
    topic,
    score,
    matchedTerms,
    hasExplicitMarketMatch
  };
}

function searchBotLibrary(query) {
  const normalizedQuery = normalizeBotText(query);
  const explicitCountry = detectBotCountry(normalizedQuery);
  const profileCountry = getBotProfileCountry();
  const contentQuery = removeBotCountryFromQuery(normalizedQuery, explicitCountry);
  const terms = getBotSearchTerms(contentQuery);
  const library = Array.isArray(window.BotContent) ? window.BotContent : [];

  const queryContext = {
    normalizedQuery,
    contentQuery,
    terms,
    explicitCountry,
    profileCountry
  };

  // Prioridad absoluta al comando/alias/frase exacta. El normalizador elimina
  // signos como el punto inicial, por eso ".loi" y "loi" llegan al mismo lugar.
  const exactTopic = findExactBotTopic(library, normalizedQuery);
  if (exactTopic) {
    return {
      ...queryContext,
      results: [{
        topic: exactTopic,
        score: 10000,
        matchedTerms: terms.length,
        hasExplicitMarketMatch: Boolean(
          explicitCountry &&
          botItemMatchesCountry(exactTopic, explicitCountry)
        )
      }]
    };
  }

  const results = library
    .map(topic => scoreBotTopic(topic, queryContext))
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);

  return {
    ...queryContext,
    results
  };
}

let botFichasCatalogPromise;

function loadBotFichasCatalog() {
  if (!botFichasCatalogPromise) {
    botFichasCatalogPromise = fetch("/fichas-tecnicas-catalog.json?v=6")
      .then(response => {
        if (!response.ok) throw new Error("Catálogo de fichas no disponible");
        return response.json();
      })
      .then(data => Array.isArray(data.documents) ? data.documents : [])
      .catch(() => []);
  }
  return botFichasCatalogPromise;
}

async function resolveBotFichaAnswer(query, search) {
  const normalized = normalizeBotText(query);
  const asksForFicha = /\b(fichas?|pips?|documentacion tecnica)\b/.test(normalized);
  if (!asksForFicha) return null;
  const requestedLanguage = search.explicitCountry === "Argentina" ? "es-AR"
    : /\b(italiano|italiana|italia)\b/.test(normalized) ? "it"
    : /\b(ingles|english)\b/.test(normalized) ? "en"
    : /\b(portugues|portuguesa|portugal)\b/.test(normalized) ? "pt"
    : null;
  const product = removeBotCountryFromQuery(normalized, search.explicitCountry)
    .replace(/\b(fichas?|tecnicas?|pips?|de|del|en|producto|documentacion|quiero|ver|buscar|necesito|la|el|una|un|italiano|italiana|italia|ingles|english|portugues|portuguesa|portugal)\b/g, " ")
    .replace(/\s+/g, " ").trim();
  if (product.length < 4) return null;

  const documents = await loadBotFichasCatalog();
  const exact = documents.filter(doc => normalizeBotText(doc.title) === product);
  const partial = documents.filter(doc =>
    normalizeBotText(doc.title).includes(product)
  );
  const productTerms = product.split(" ").filter(term => term.length > 1);
  let matches = exact.length ? exact : partial.length ? partial : documents.filter(doc => {
    const titleTerms = normalizeBotText(doc.title).split(" ");
    return productTerms.every(term => titleTerms.includes(term));
  });
  if (!matches.length) return null;

  // A short search such as "collagen+" can match a different product with the
  // same ingredient in its name. Prefer the Spanish product's exact title for
  // the other-language versions when that title exists in the catalog.
  if (!exact.length && matches.some(doc => doc.language === "es-AR")) {
    const spanishTitle = normalizeBotText(matches.find(doc => doc.language === "es-AR").title);
    if (matches.some(doc => doc.language !== "es-AR" && normalizeBotText(doc.title) === spanishTitle)) {
      matches = matches.filter(doc => normalizeBotText(doc.title) === spanishTitle);
    }
  }

  const label = { "es-AR": "Español", en: "Inglés", it: "Italiano", pt: "Portugués" };
  const primaryLanguage = requestedLanguage || "es-AR";
  const primary = matches.filter(doc => doc.language === primaryLanguage).sort((a, b) => {
    const rank = doc => {
      const title = normalizeBotText(doc.title).replace(/^ageloc /, "");
      if (title === product) return 0;
      if (title === `${product} io` || title === `${product} system`) return 1;
      return title.startsWith(`${product} `) ? 2 : 3;
    };
    return rank(a) - rank(b);
  });
  const secondary = matches.filter(doc => doc.language !== primaryLanguage);
  const productTitle = exact[0]?.title || (primary.length === 1 ? primary[0].title : product);
  const note = primary.length
    ? `Encontré ${primary.length === 1 ? "una ficha" : "fichas"} de ${productTitle}${primaryLanguage === "es-AR" ? "" : ` en ${label[primaryLanguage]}`}. Podés ${primary.length === 1 ? "verla, compartirla o descargarla" : "verlas, compartirlas o descargarlas"}.`
    : primaryLanguage === "es-AR"
      ? normalizeBotText(productTitle) === "lifepak elements"
        ? "La ficha de LifePak Elements para Argentina todavía no está cargada. Las versiones en otros idiomas corresponden a otra formulación y no deben usarse como ficha argentina."
        : `La ficha de ${productTitle} en español todavía no está cargada. Hay versiones en otros idiomas.`
      : `No encontré la ficha de ${productTitle} en ${label[primaryLanguage]}. Hay versiones en otros idiomas.`;
  const blocks = [
    { type: "text", content: note },
    ...primary.slice(0, 4).map(doc => ({
      type: "ficha",
      title: doc.title,
      description: [doc.language === "es-AR" ? "" : label[doc.language] || doc.language, doc.availabilityNote].filter(Boolean).join(" · "),
      language: doc.language,
      languageLabel: label[doc.language],
      url: doc.url
    }))
  ];
  const asFicha = doc => ({
    type: "ficha", title: doc.title,
    description: [label[doc.language], doc.availabilityNote].filter(Boolean).join(" · "),
    language: doc.language, languageLabel: label[doc.language], url: doc.url
  });
  if (primary.length > 4) blocks.push({
    type: "ficha-folder", title: "Más fichas", items: primary.slice(4).map(asFicha)
  });
  if (secondary.length) blocks.push({
    type: "ficha-folder",
    title: "Otros idiomas",
    description: [...new Set(secondary.map(doc => label[doc.language] || doc.language))].join(" · "),
    items: secondary.map(asFicha)
  });
  return { topicId: `ficha-${product.replace(/\s+/g, "-")}`, topicTitle: "Fichas técnicas", blocks };
}

async function resolveBotAnswer(q) {
  const search = searchBotLibrary(q);
  const winner = search.results[0]?.topic || null;
  const fichaAnswer = await resolveBotFichaAnswer(q, search);
  if (fichaAnswer) return fichaAnswer;

  if (!winner) {
    const marketText = search.explicitCountry
      ? ` para ${search.explicitCountry}`
      : "";

    return {
      topicId: null,
      topicTitle: "",
      blocks: [
        {
          type: "text",
          content:
            `No encontré todavía contenido cargado${marketText} que coincida con esa búsqueda. Probá con otras palabras o buscá otro recurso.`
        }
      ]
    };
  }

  const countryBlocks = filterBotBlocksForCountry(
    winner.blocks || [],
    search.explicitCountry,
    search.profileCountry
  );
  const countrySlug = search.explicitCountry
    ? normalizeBotText(search.explicitCountry).replace(/\s+/g, "-")
    : "";
  const isCountryAgreementCommand =
    search.contentQuery === "acuerdo" &&
    search.explicitCountry &&
    winner.id === "tramites-" + countrySlug;

  const responseBlocks = isCountryAgreementCommand
    ? countryBlocks.filter(block => {
        if (block.type !== "document") return false;
        const agreementText = [
          block.title,
          block.description,
          ...(block.sections || []).flatMap(section => [
            section?.title,
            section?.body
          ])
        ].filter(Boolean).join(" ");
        return normalizeBotText(agreementText).includes("acuerdo");
      })
    : countryBlocks;

  return {
    topicId: winner.id,
    topicTitle: winner.title || "",
    blocks: responseBlocks
  };
}

function showBotTyping() {
  const thread = document.getElementById("botThread");
  if (!thread || document.getElementById("botTyping")) return;

  const typing = document.createElement("div");
  typing.id = "botTyping";
  typing.className = "bot-message bot-message-bot bot-typing-wrap";
  typing.innerHTML = `<div class="bubble bot bot-typing" aria-label="Escribiendo"><i></i><i></i><i></i></div>`;
  thread.appendChild(typing);
  scrollBotToEnd("smooth");
}

async function botAsk(q) {
  const question = String(q || "").trim();
  if (!question) return;

  const messages = loadBotConversation();

  // NU APP · REPETICIÓN CONSECUTIVA V105
  // Bloquea solamente el mismo pedido dos veces seguidas. Si hubo otro pedido
  // en el medio, el comando vuelve a responder con normalidad.
  const lastUserMessage = [...messages]
    .reverse()
    .find(message => message?.role === "user");
  if (
    lastUserMessage &&
    normalizeBotText(lastUserMessage.text) === normalizeBotText(question)
  ) {
    if (typeof toast === "function") {
      toast("Ese recurso ya es el último de la conversación.", {
        type: "info",
        duration: 2400
      });
    }
    return;
  }

  messages.push(createBotMessage("user", question));
  saveBotConversation(messages);
  const irisSession = window.NuIrisExperience?.session();
  renderBotConversation({ scroll: true });
  showBotTyping();

  const response = await resolveBotAnswer(question);
  let finalResponse = response;

  const irisEscalation =
    window.IrisAiClientEscalationV1;

  if (
    irisEscalation?.isDeterministicMissV1(
      response
    )
  ) {
    const escalated =
      await irisEscalation
        .tryIrisAiBotEscalationV1({
          question,
          deterministicResponse: response,
          profile:
            typeof getRoutineProfile === "function"
              ? getRoutineProfile()
              : null
        });

    if (escalated) {
      finalResponse = escalated;
    }
  }

  setTimeout(() => {
    if (irisSession && !window.NuIrisExperience?.isCurrent(irisSession)) {
      window.NuIrisExperience?.appendDetached(irisSession, createBotMessage("bot", finalResponse));
      return;
    }
    const nextMessages = loadBotConversation();
    nextMessages.push(
      createBotMessage(
        "bot",
        finalResponse
      )
    );
    saveBotConversation(nextMessages);
    renderBotConversation({ scroll: true });
  }, 420);
}

function syncBotSendState() {
  const input = document.getElementById("botInput");
  const send = document.querySelector(".bot-send");
  if (!input || !send) return;

  const ready = Boolean(input.value.trim());
  send.disabled = !ready;
  send.setAttribute("aria-disabled", String(!ready));
}

function submitBotInput() {
  const input = document.getElementById("botInput");
  const q = input?.value.trim();
  if (!q) return;

  input.value = "";
  syncBotSendState();
  botAsk(q);
}

document
  .querySelector(".bot-send")
  ?.addEventListener("click", submitBotInput);

const botInput = document.getElementById("botInput");

botInput?.addEventListener("input", syncBotSendState);
syncBotSendState();

botInput?.addEventListener("keydown", e => {
  if (e.key !== "Enter" || e.shiftKey || e.isComposing) return;
  e.preventDefault();
  submitBotInput();
});

function updateBotKeyboardState() {
  if (!botInput) return;

  const viewport = window.visualViewport;
  const focused = document.activeElement === botInput;
  const viewportHeight = viewport?.height || window.innerHeight;
  const keyboardOpen = focused && (window.innerHeight - viewportHeight > 140);

  document.body.classList.toggle("keyboard-open", keyboardOpen);
  document.documentElement.style.setProperty("--bot-visual-height", `${Math.round(viewportHeight)}px`);

  if (keyboardOpen) {
    requestAnimationFrame(() => {
      scrollBotToEnd("auto");
    });
  }
}

botInput?.addEventListener("focus", () => {
  setTimeout(() => {
    updateBotKeyboardState();
    scrollBotToEnd("auto");
  }, 120);
});

botInput?.addEventListener("blur", () => {
  setTimeout(updateBotKeyboardState, 80);
});

if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", () => {
    updateBotKeyboardState();
    if (document.activeElement === botInput) {
      setTimeout(() => scrollBotToEnd("auto"), 40);
    }
  });
  window.visualViewport.addEventListener("scroll", updateBotKeyboardState);
}

window.addEventListener("resize", updateBotKeyboardState);

