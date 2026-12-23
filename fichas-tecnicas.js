(() => {
  "use strict";
  const search = document.getElementById("search");
  const category = document.getElementById("category");
  const filters = document.querySelectorAll("[data-lang]");
  const otherLanguages = document.getElementById("other-languages");
  const resetLanguage = document.getElementById("reset-language");
  const count = document.getElementById("count");
  const suggestions = document.getElementById("suggestions");
  const results = document.getElementById("results");
  const more = document.getElementById("more");
  const viewer = document.getElementById("viewer");
  const viewerTitle = document.getElementById("viewer-title");
  const viewerFrame = document.getElementById("viewer-frame");
  const viewerClose = document.getElementById("viewer-close");
  const viewerShare = document.getElementById("viewer-share");
  const viewerDownload = document.getElementById("viewer-download");
  const viewerExternal = document.getElementById("viewer-external");
  const shareStatus = document.getElementById("share-status");
  const labels = { "es-AR": "Español", it: "Italiano", en: "Inglés", pt: "Portugués" };
  let documents = [];
  let language = "es-AR";
  let shown = 30;
  let currentDocument = null;
  let previousFocus = null;
  const initialQuery = new URLSearchParams(window.location.search);
  if (initialQuery.get("q")) search.value = initialQuery.get("q");

  const normalize = value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const element = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  };

  const pdfUrl = doc => new URL(doc.url, window.location.href).href;

  function showViewer(doc) {
    if (viewer.hidden) previousFocus = document.activeElement;
    currentDocument = doc;
    viewerTitle.textContent = doc.language === "es-AR" ? doc.title : `${doc.title} · ${labels[doc.language]}`;
    viewerFrame.title = `Ficha técnica: ${doc.title}`;
    viewerFrame.src = doc.url;
    viewerDownload.href = doc.url;
    viewerDownload.download = doc.url.split("/").pop();
    viewerExternal.href = doc.url;
    shareStatus.hidden = true;
    viewer.hidden = false;
    document.querySelector("main").inert = true;
    document.querySelector("header").inert = true;
    document.body.style.overflow = "hidden";
    viewerClose.focus();
  }

  function hideViewer() {
    if (viewer.hidden) return;
    viewer.hidden = true;
    viewerFrame.removeAttribute("src");
    currentDocument = null;
    document.querySelector("main").inert = false;
    document.querySelector("header").inert = false;
    document.body.style.overflow = "";
    if (previousFocus?.isConnected) previousFocus.focus();
    previousFocus = null;
  }

  function openViewer(doc) {
    showViewer(doc);
    history.pushState({ irisFichaViewer: doc.url }, "", window.location.href);
  }

  function closeViewer() {
    const hasViewerHistory = history.state?.irisFichaViewer === currentDocument?.url;
    hideViewer();
    if (hasViewerHistory) history.back();
  }

  async function share(doc, status = shareStatus) {
    const url = pdfUrl(doc);
    status.hidden = true;
    if (navigator.share) {
      try {
        await navigator.share({ title: `Ficha técnica: ${doc.title}`, url });
        return;
      } catch (error) {
        if (error?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = "Enlace copiado. Ya podés pegarlo en WhatsApp o donde quieras.";
      status.hidden = false;
    } catch {
      window.NuDialogs.copy("Copiá el enlace de la ficha para compartirlo:", url);
    }
  }

  viewerClose.addEventListener("click", closeViewer);
  viewerShare.addEventListener("click", () => { if (currentDocument) share(currentDocument); });
  window.addEventListener("keydown", event => {
    if (event.key === "Escape" && !viewer.hidden) closeViewer();
  });
  window.addEventListener("popstate", event => {
    const doc = documents.find(item => item.url === event.state?.irisFichaViewer);
    if (doc) showViewer(doc);
    else hideViewer();
  });

  function selectLanguage(nextLanguage, shouldRender = true) {
    language = nextLanguage;
    filters.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.lang === language)));
    otherLanguages.open = language !== "es-AR";
    resetLanguage.hidden = language === "es-AR";
    shown = 30;
    if (shouldRender) render();
  }

  function render() {
    const query = normalize(search.value.trim());
    const selectedCategory = category.value;
    const queryMatches = documents.filter(doc =>
      (selectedCategory === "all" || doc.category === selectedCategory) &&
      normalize(`${doc.title} ${doc.category} ${labels[doc.language]}`).includes(query)
    );
    const filtered = queryMatches.filter(doc => language === "all" || doc.language === language);
    if (language === "all") filtered.sort((a, b) =>
      Number(b.language === "es-AR") - Number(a.language === "es-AR")
    );
    const fragment = document.createDocumentFragment();
    for (const doc of filtered.slice(0, shown)) {
      const card = element("article", undefined, "card");
      const title = element("h2", doc.title);
      const meta = element("div", doc.language === "es-AR" ? doc.category : `${labels[doc.language]} · ${doc.category}`, "meta");
      if (doc.availabilityNote) meta.append(element("span", ` · ${doc.availabilityNote}`));
      const actions = element("div", undefined, "actions");
      const view = element("button", "Ver ficha");
      view.type = "button";
      view.addEventListener("click", () => openViewer(doc));
      const shareButton = element("button", "Compartir");
      shareButton.type = "button";
      const cardShareStatus = element("p", "", "share-status");
      cardShareStatus.hidden = true;
      cardShareStatus.setAttribute("role", "status");
      shareButton.addEventListener("click", () => share(doc, cardShareStatus));
      const download = element("a", "Descargar PDF");
      download.href = doc.url;
      download.download = doc.url.split("/").pop();
      actions.append(view, shareButton, download);
      card.append(title, meta, actions, cardShareStatus);
      fragment.append(card);
    }
    results.replaceChildren(fragment);
    const alternatives = language === "es-AR" && query && !filtered.length
      ? queryMatches.filter(doc => doc.language !== "es-AR")
      : [];
    suggestions.hidden = !alternatives.length;
    suggestions.replaceChildren();
    if (alternatives.length) {
      suggestions.append(element("p", "No encontré esta ficha en español. Hay versiones en otros idiomas:"));
      const choices = element("div", undefined, "filters");
      for (const code of ["it", "en", "pt"]) {
        const available = alternatives.filter(doc => doc.language === code);
        if (!available.length) continue;
        const choice = element("button", `${labels[code]} (${available.length})`);
        choice.type = "button";
        choice.addEventListener("click", () => selectLanguage(code));
        choices.append(choice);
      }
      suggestions.append(choices);
    }
    count.textContent = alternatives.length
      ? "Sin ficha en español para esta búsqueda"
      : `${filtered.length} ${filtered.length === 1 ? "ficha encontrada" : "fichas encontradas"}`;
    if (!filtered.length && !alternatives.length) results.append(element("p", "No encontramos fichas con esos filtros. Probá con otro nombre o idioma.", "empty"));
    more.hidden = filtered.length <= shown;
  }

  filters.forEach(button => button.addEventListener("click", () => {
    selectLanguage(button.dataset.lang);
  }));
  resetLanguage.addEventListener("click", () => selectLanguage("es-AR"));
  search.addEventListener("input", () => { shown = 30; render(); });
  category.addEventListener("change", () => { shown = 30; render(); });
  more.addEventListener("click", () => { shown += 30; render(); });

  fetch("/fichas-tecnicas-catalog.json?v=6")
    .then(response => {
      if (!response.ok) throw new Error("Catálogo no disponible");
      return response.json();
    })
    .then(data => {
      documents = data.documents;
      for (const name of [...new Set(documents.map(doc => doc.category))].sort((a, b) => a.localeCompare(b, "es"))) {
        const option = element("option", name);
        option.value = name;
        category.append(option);
      }
      const requestedDoc = documents.find(doc => doc.url === initialQuery.get("doc"));
      const requestedLanguage = requestedDoc?.language || initialQuery.get("lang");
      if (["all", "es-AR", "it", "en", "pt"].includes(requestedLanguage)) {
        selectLanguage(requestedLanguage, false);
      }
      render();
      if (requestedDoc) openViewer(requestedDoc);
    })
    .catch(() => { count.textContent = "No pudimos cargar las fichas. Volvé a intentar más tarde."; });
})();
