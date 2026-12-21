(() => {
  "use strict";

  let pdfModulePromise;
  let active = null;
  let serial = 0;

  function pdfModule() {
    if (!pdfModulePromise) {
      pdfModulePromise = import("/assets/iris/pdf-viewer/pdf.min.mjs").then(module => {
        module.GlobalWorkerOptions.workerSrc = "/assets/iris/pdf-viewer/pdf.worker.min.mjs";
        return module;
      });
    }
    return pdfModulePromise;
  }

  function make(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function clearViewer() {
    if (!active) return;
    const current = active;
    active = null;
    current.renderTask?.cancel();
    current.loadingTask?.destroy();
    current.layer.remove();
    document.removeEventListener("keydown", current.onKeydown);
    document.body.style.overflow = current.bodyOverflow;
    if (current.background) current.background.inert = current.wasInert;
    if (current.previousFocus?.isConnected) current.previousFocus.focus();
  }

  function closeViewer() {
    if (!active) return;
    const ownsHistory = history.state?.irisFichaViewer?.token === active.token;
    clearViewer();
    if (ownsHistory) history.back();
  }

  async function renderPage(current, number) {
    if (!current.pdf || active !== current) return;
    current.renderTask?.cancel();
    const attempt = ++current.renderAttempt;
    current.pageNumber = number;
    current.pageLabel.textContent = `${number} de ${current.pdf.numPages}`;
    current.prev.disabled = number <= 1;
    current.next.disabled = number >= current.pdf.numPages;
    current.status.textContent = "Cargando página…";

    try {
      const page = await current.pdf.getPage(number);
      if (active !== current || attempt !== current.renderAttempt) return;
      const base = page.getViewport({ scale: 1 });
      const availableWidth = Math.max(160, Math.min(current.pages.clientWidth - 32, 900));
      const scale = availableWidth / base.width;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: scale * pixelRatio });
      const canvas = make("canvas", undefined, "iris-ficha-canvas");
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      canvas.style.width = `${Math.round(base.width * scale)}px`;
      canvas.style.height = `${Math.round(base.height * scale)}px`;
      current.pages.replaceChildren(canvas, current.status);
      current.pages.scrollTop = 0;
      current.renderTask = page.render({ canvas, canvasContext: canvas.getContext("2d"), viewport });
      await current.renderTask.promise;
      if (active === current && attempt === current.renderAttempt) current.status.textContent = "";
    } catch (error) {
      if (active !== current || attempt !== current.renderAttempt || error?.name === "RenderingCancelledException") return;
      current.status.textContent = "No se pudo mostrar esta página. Podés abrir o descargar el PDF.";
      current.fallback.hidden = false;
    }
  }

  async function loadPdf(current) {
    try {
      const pdfjs = await pdfModule();
      if (active !== current) return;
      current.loadingTask = pdfjs.getDocument({ url: current.doc.url });
      current.pdf = await current.loadingTask.promise;
      if (active !== current) return;
      current.navigation.hidden = current.pdf.numPages < 2;
      await renderPage(current, 1);
    } catch (error) {
      if (active !== current) return;
      console.warn("No se pudo mostrar la ficha técnica", error);
      current.status.textContent = "No se pudo previsualizar el PDF en este dispositivo. Podés abrirlo o descargarlo.";
      current.fallback.hidden = false;
    }
  }

  async function share(current) {
    const url = new URL(current.doc.url, location.href).href;
    if (navigator.share) {
      try {
        await navigator.share({ title: `Ficha técnica: ${current.doc.title}`, url });
        return;
      } catch (error) {
        if (error?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      if (active === current) current.status.textContent = "Enlace copiado para compartir.";
    } catch {
      window.prompt("Copiá el enlace para compartir la ficha:", url);
    }
  }

  function showViewer(doc, token) {
    clearViewer();
    const previousFocus = document.activeElement;
    const background = document.getElementById("app") || document.querySelector("main");
    const layer = make("section", undefined, "iris-ficha-viewer");
    layer.setAttribute("role", "dialog");
    layer.setAttribute("aria-modal", "true");
    layer.setAttribute("aria-label", `Ficha técnica: ${doc.title}`);

    const toolbar = make("div", undefined, "iris-ficha-toolbar");
    const close = make("button", undefined, "iris-ficha-close");
    close.type = "button";
    close.setAttribute("aria-label", "Volver a Iris");
    const backIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    backIcon.setAttribute("viewBox", "0 0 24 24");
    backIcon.setAttribute("aria-hidden", "true");
    backIcon.setAttribute("focusable", "false");
    const backPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
    backPath.setAttribute("d", "M19 12H5m7-7-7 7 7 7");
    backIcon.append(backPath);
    close.append(backIcon, make("span", "Volver a Iris"));
    close.onclick = closeViewer;
    const title = make("strong", doc.language && doc.language !== "es-AR" ? `${doc.title} · ${doc.languageLabel || doc.language}` : doc.title);
    const actions = make("div", undefined, "iris-ficha-actions");
    const shareButton = make("button", "Compartir");
    shareButton.type = "button";
    const download = make("a", "Descargar PDF");
    download.href = doc.url;
    download.download = doc.url.split("/").pop();
    actions.append(shareButton, download);
    toolbar.append(close, title, actions);

    const pages = make("div", undefined, "iris-ficha-pages");
    const status = make("p", "Cargando ficha…", "iris-ficha-status");
    status.setAttribute("role", "status");
    pages.append(status);
    const navigation = make("div", undefined, "iris-ficha-navigation");
    navigation.hidden = true;
    const prev = make("button", "← Anterior");
    const pageLabel = make("span", "1 de 1");
    const next = make("button", "Siguiente →");
    prev.type = next.type = "button";
    navigation.append(prev, pageLabel, next);
    const fallback = make("a", "Abrir PDF en el navegador", "iris-ficha-fallback");
    fallback.href = doc.url;
    fallback.target = "_blank";
    fallback.rel = "noopener noreferrer";
    fallback.hidden = true;
    layer.append(toolbar, pages, navigation, fallback);

    const current = {
      doc, token, layer, pages, status, navigation, prev, next, pageLabel, fallback,
      previousFocus, background, wasInert: Boolean(background?.inert),
      bodyOverflow: document.body.style.overflow, renderAttempt: 0,
      onKeydown: event => { if (event.key === "Escape") closeViewer(); }
    };
    shareButton.onclick = () => share(current);
    prev.onclick = () => renderPage(current, current.pageNumber - 1);
    next.onclick = () => renderPage(current, current.pageNumber + 1);
    document.body.append(layer);
    if (background) background.inert = true;
    document.body.style.overflow = "hidden";
    active = current;
    document.addEventListener("keydown", current.onKeydown);
    close.focus();
    loadPdf(current);
  }

  window.addEventListener("popstate", event => {
    const state = event.state?.irisFichaViewer;
    if (!state) clearViewer();
    else if (!active || active.token !== state.token) showViewer(state.doc, state.token);
  });

  window.IrisFichaViewer = {
    open(doc) {
      if (!doc?.url || !doc?.title) return;
      const token = ++serial;
      history.pushState({ ...(history.state || {}), irisFichaViewer: { token, doc } }, "", location.href);
      showViewer(doc, token);
    },
    close: closeViewer
  };
})();
