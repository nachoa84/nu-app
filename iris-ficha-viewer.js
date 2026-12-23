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

  const icons = {
    back: "m14 6-6 6 6 6",
    share: "M12 16V3m-5 5 5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6",
    download: "M12 3v12m-5-5 5 5 5-5M5 17v3h14v-3"
  };

  function icon(name) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", icons[name]);
    svg.append(path);
    return svg;
  }

  function iconButton(name, label, className) {
    const button = make("button", undefined, className);
    button.type = "button";
    button.setAttribute("aria-label", label);
    button.title = label;
    button.append(icon(name));
    return button;
  }

  function clearViewer() {
    if (!active) return;
    const current = active;
    active = null;
    clearTimeout(current.resizeTimer);
    clearTimeout(current.noticeTimer);
    current.observer?.disconnect();
    current.resizeObserver?.disconnect();
    window.removeEventListener("resize", current.onResize);
    document.removeEventListener("keydown", current.onKeydown);
    for (const item of current.items) {
      clearTimeout(item.releaseTimer);
      item.task?.cancel();
    }
    const destroying = current.loadingTask?.destroy();
    destroying?.catch?.(() => {});
    current.layer.remove();
    document.body.style.overflow = current.bodyOverflow;
    if (current.background) current.background.inert = current.wasInert;
    if (current.previousFocus?.isConnected) current.previousFocus.focus({ preventScroll: true });
  }

  function closeViewer() {
    if (!active) return;
    const ownsHistory = history.state?.irisFichaViewer?.token === active.token;
    clearViewer();
    if (ownsHistory) history.back();
  }

  function releasePage(item) {
    clearTimeout(item.releaseTimer);
    item.releaseTimer = setTimeout(() => {
      if (item.visible) return;
      item.canvas?.remove();
      item.canvas = null;
      if (!item.failed) item.message.hidden = false;
    }, 15000);
  }

  function enqueue(current, item) {
    if (active !== current || !item.visible || item.canvas || item.pending || item.failed) return;
    item.pending = true;
    current.queue.push(item);
    pump(current);
  }

  function pump(current) {
    while (active === current && current.running < 2 && current.queue.length) {
      const item = current.queue.shift();
      if (!item.visible) { item.pending = false; continue; }
      current.running++;
      renderPage(current, item).finally(() => {
        item.pending = false;
        item.task = null;
        current.running--;
        if (active === current && item.visible && !item.canvas && !item.failed) enqueue(current, item);
        pump(current);
      });
    }
  }

  async function renderPage(current, item) {
    try {
      const page = await current.pdf.getPage(item.number);
      if (active !== current || !item.visible) return;
      const base = page.getViewport({ scale: 1 });
      item.element.style.aspectRatio = String(base.width / base.height);
      const width = Math.max(1, Math.min(item.element.clientWidth, 1100));
      const scale = width / base.width;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: scale * ratio });
      const canvas = make("canvas", undefined, "iris-ficha-canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", "Página " + item.number + " de " + current.pdf.numPages);
      item.task = page.render({ canvas, canvasContext: canvas.getContext("2d"), viewport });
      await item.task.promise;
      if (active !== current || !item.visible) return;
      item.canvas = canvas;
      item.element.append(canvas);
      item.message.hidden = true;
    } catch (error) {
      if (active !== current || error?.name === "RenderingCancelledException") return;
      item.failed = true;
      item.message.textContent = "No se pudo mostrar esta página.";
      item.message.hidden = false;
    }
  }

  function buildPages(current, ratio) {
    current.pages.replaceChildren();
    for (let number = 1; number <= current.pdf.numPages; number++) {
      const element = make("div", undefined, "iris-ficha-page");
      element.style.aspectRatio = String(ratio);
      element.setAttribute("aria-label", "Página " + number);
      const message = make("span", "Cargando página…", "iris-ficha-page-message");
      element.append(message);
      const item = { number, element, message, visible: false, pending: false, canvas: null, task: null };
      current.items.push(item);
      current.pageMap.set(element, item);
      current.pages.append(element);
    }
    if (typeof IntersectionObserver === "function") {
      current.observer = new IntersectionObserver(entries => {
        if (active !== current) return;
        for (const entry of entries) {
          const item = current.pageMap.get(entry.target);
          if (!item) continue;
          item.visible = entry.isIntersecting;
          clearTimeout(item.releaseTimer);
          if (item.visible) enqueue(current, item);
          else releasePage(item);
        }
      }, { root: current.pages, rootMargin: "700px 0px" });
      current.items.forEach(item => current.observer.observe(item.element));
    } else {
      current.items.forEach(item => { item.visible = true; enqueue(current, item); });
    }
    current.width = current.pages.clientWidth;
  }

  function resizePages(current) {
    if (active !== current || !current.pdf || !current.items.length) return;
    const width = current.pages.clientWidth;
    if (!width || Math.abs(width - current.width) < 2) return;
    const top = current.pages.getBoundingClientRect().top;
    const anchor = current.items.find(item => item.element.getBoundingClientRect().bottom > top);
    const bounds = anchor?.element.getBoundingClientRect();
    const fraction = bounds ? Math.max(0, (top - bounds.top) / bounds.height) : 0;
    const number = anchor?.number || 1;
    current.observer?.disconnect();
    for (const item of current.items) {
      clearTimeout(item.releaseTimer);
      item.visible = false;
      item.task?.cancel();
    }
    // Reuse item containers so pending render tasks can finish safely.
    current.items.forEach(item => {
      item.canvas?.remove();
      item.canvas = null;
      item.message.hidden = false;
    });
    current.width = width;
    if (typeof IntersectionObserver === "function") {
      current.observer = new IntersectionObserver(entries => {
        if (active !== current) return;
        for (const entry of entries) {
          const item = current.pageMap.get(entry.target);
          if (!item) continue;
          item.visible = entry.isIntersecting;
          clearTimeout(item.releaseTimer);
          if (item.visible) enqueue(current, item);
          else releasePage(item);
        }
      }, { root: current.pages, rootMargin: "700px 0px" });
      current.items.forEach(item => current.observer.observe(item.element));
    } else {
      current.items.forEach(item => { item.visible = true; enqueue(current, item); });
    }
    const target = current.items[number - 1]?.element;
    if (target) {
      const rect = target.getBoundingClientRect();
      current.pages.scrollTop += rect.top - top + rect.height * fraction;
    }
  }

  async function loadPdf(current) {
    try {
      const pdfjs = await pdfModule();
      if (active !== current) return;
      current.loadingTask = pdfjs.getDocument({ url: current.doc.url });
      current.pdf = await current.loadingTask.promise;
      if (active !== current) return;
      const first = await current.pdf.getPage(1);
      if (active !== current) return;
      const base = first.getViewport({ scale: 1 });
      buildPages(current, base.width / base.height);
      current.onResize();
    } catch (error) {
      if (active !== current) return;
      console.warn("No se pudo mostrar el documento", error);
      current.pages.replaceChildren(make("p", "No se pudo previsualizar el documento. Podés descargarlo.", "iris-ficha-status"));
      current.fallback.hidden = false;
    }
  }

  async function share(current) {
    const url = new URL(current.doc.url, location.href).href;
    if (navigator.share) {
      try {
        await navigator.share({ title: current.doc.title, url });
        return;
      } catch (error) {
        if (error?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      if (active === current) {
        current.notice.textContent = "Enlace copiado";
        clearTimeout(current.noticeTimer);
        current.noticeTimer = setTimeout(() => { current.notice.textContent = ""; }, 2500);
      }
    } catch {
      window.NuDialogs.copy("Copiá el enlace para compartir:", url);
    }
  }

  function showViewer(doc, token) {
    clearViewer();
    const previousFocus = document.activeElement;
    const background = document.getElementById("app") || document.querySelector("main");
    const layer = make("section", undefined, "iris-ficha-viewer");
    layer.setAttribute("role", "dialog");
    layer.setAttribute("aria-modal", "true");
    layer.setAttribute("aria-label", doc.title);
    const toolbar = make("header", undefined, "iris-ficha-toolbar");
    const close = iconButton("back", "Volver a la pantalla anterior", "iris-ficha-icon iris-ficha-close");
    close.onclick = closeViewer;
    const heading = make("div", undefined, "iris-ficha-heading");
    heading.append(make("small", "Documento"), make("strong", doc.language && doc.language !== "es-AR"
      ? doc.title + " · " + (doc.languageLabel || doc.language) : doc.title));
    const actions = make("div", undefined, "iris-ficha-actions");
    const shareButton = iconButton("share", "Compartir documento", "iris-ficha-icon");
    const download = make("a", undefined, "iris-ficha-icon");
    download.setAttribute("aria-label", "Descargar PDF");
    download.title = "Descargar PDF";
    download.href = doc.url;
    download.download = new URL(doc.url, location.href).pathname.split("/").pop();
    download.append(icon("download"));
    actions.append(shareButton, download);
    toolbar.append(close, heading, actions);
    const pages = make("div", undefined, "iris-ficha-pages");
    pages.setAttribute("tabindex", "0");
    pages.setAttribute("aria-label", "Páginas del documento");
    pages.append(make("p", "Cargando documento…", "iris-ficha-status"));
    const notice = make("div", undefined, "iris-ficha-notice");
    notice.setAttribute("role", "status");
    const fallback = make("a", "Abrir PDF en el navegador", "iris-ficha-fallback");
    fallback.href = doc.url;
    fallback.target = "_blank";
    fallback.rel = "noopener noreferrer";
    fallback.hidden = true;
    layer.append(toolbar, pages, fallback, notice);
    const current = {
      doc, token, layer, pages, notice, fallback, previousFocus, background,
      wasInert: Boolean(background?.inert), bodyOverflow: document.body.style.overflow,
      items: [], pageMap: new Map(), queue: [], running: 0,
      onKeydown: event => { if (event.key === "Escape") closeViewer(); },
      onResize: () => {
        clearTimeout(current.resizeTimer);
        current.resizeTimer = setTimeout(() => resizePages(current), 180);
      }
    };
    shareButton.onclick = () => share(current);
    document.body.append(layer);
    if (background) background.inert = true;
    document.body.style.overflow = "hidden";
    active = current;
    document.addEventListener("keydown", current.onKeydown);
    window.addEventListener("resize", current.onResize);
    if (typeof ResizeObserver === "function") {
      current.resizeObserver = new ResizeObserver(current.onResize);
      current.resizeObserver.observe(pages);
    }
    close.focus({ preventScroll: true });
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

  // Keep same-origin PDF links inside the app, including documents outside Iris.
  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey) return;
    const link = event.target.closest?.("a[href]");
    if (!link || link.hasAttribute("download") || link.closest(".iris-ficha-viewer")) return;
    let url;
    try { url = new URL(link.href, location.href); } catch { return; }
    if (url.origin !== location.origin || !/\.pdf$/i.test(url.pathname)) return;
    const title = link.closest(".npc-doc")?.querySelector("strong")?.textContent ||
      link.getAttribute("data-document-title") ||
      (link.textContent.trim() && !/^(abrir|ver|pdf)$/i.test(link.textContent.trim()) ? link.textContent.trim() : "Documento PDF");
    event.preventDefault();
    event.stopPropagation();
    window.IrisFichaViewer.open({ title, url: url.href });
  }, true);
})();
