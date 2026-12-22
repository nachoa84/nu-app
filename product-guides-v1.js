/* Product guides live in Contenido. IRIS opens the same guides by ID. */
(() => {
  "use strict";
  const guides = window.NuProductGuideData || {};
  const products = {
    "lumispa-10": "LumiSpa", "wellspa-10": "WellSpa",
    "galvanicspa-10": "Galvanic Spa", "collagen-30": "Collagen+"
  };
  const destinations = {
    "galvanic-usage": ["galvanicspa-10", "faq"],
    "collagen-usage": ["collagen-30", "faq"],
    "box-colageno": ["collagen-30", ""]
  };
  let locationState = null;
  const root = () => document.getElementById("nuProductContent");
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const paths = {
    back:"m15 5-7 7 7 7", arrow:"m9 5 7 7-7 7",
    file:"M5 2h9l5 5v15H5z M14 2v6h5 M9 13h8 M9 17h8"
  };
  function icon(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + paths[name] + '"/></svg>';
  }
  function tile(title, subtitle, click) {
    const button = el("button", "npc-tile npc-tone-0");
    button.type = "button";
    const symbol = el("span", "npc-symbol"); symbol.innerHTML = icon("file");
    const copy = el("span", "npc-tile-copy");
    copy.append(el("strong", "", title), el("small", "", subtitle));
    const arrow = el("span", "npc-arrow"); arrow.innerHTML = icon("arrow");
    button.append(symbol, copy, arrow);
    button.onclick = click;
    return button;
  }
  function openProduct(id, section) {
    const previous = locationState ? {...locationState} : null;
    const onBack = previous ? () => open(previous.id, previous.origin, previous.productId) : null;
    return window.NuProductContent?.openSection(id, section, onBack);
  }
  function back() {
    const state = locationState;
    if (!state) return activateMainView("misrutinas");
    if (state.origin === "iris") { locationState = null; return activateMainView("bot"); }
    if (state.origin === "product" && state.productId) {
      locationState = null;
      return window.NuProductContent?.openSection(state.productId, "");
    }
    if (state.id !== "index") return open("index", "content");
    locationState = null;
    activateMainView("misrutinas");
  }
  function render(id) {
    const container = root(); if (!container) return;
    container.replaceChildren();
    const guide = guides[id];
    const title = id === "index" ? "Guías de productos" : guide.title;
    const top = el("div", "npc-top");
    const backButton = el("button", "npc-back");
    backButton.type = "button"; backButton.setAttribute("aria-label", "Volver");
    backButton.innerHTML = icon("back"); backButton.onclick = back;
    const heading = el("div");
    heading.append(el("span", "", "Contenido"), el("h1", "", title));
    top.append(backButton, heading); container.append(top);
    if (id === "index") {
      container.append(el("p", "npc-sub", "Uso, asesoramiento y recursos de productos."));
      container.append(el("h2", "npc-heading", "Guías"));
      const list = el("div", "npc-sections");
      for (const [key, entry] of Object.entries(guides)) {
        list.append(tile(entry.title, "Abrir guía", () => open(key, "index")));
      }
      container.append(list, el("h2", "npc-heading", "Productos"));
      const productList = el("div", "npc-sections");
      for (const [key, name] of Object.entries(products)) {
        productList.append(tile(name, "Uso, preguntas y documentos", () => openProduct(key, "")));
      }
      container.append(productList);
      return;
    }
    for (const block of guide.blocks) {
      if (block.type === "text") {
        const intro = el("p", "npc-note nu-guide-text", block.content);
        container.append(intro);
      } else if (block.type === "document") {
        const article = el("article", "npc-message nu-guide-document");
        if (block.title) article.append(el("h2", "", block.title));
        if (block.description) article.append(el("p", "nu-guide-text", block.description));
        for (const section of block.sections || []) {
          if (section.category) article.append(el("small", "npc-note", section.category));
          if (section.title) article.append(el("h3", "", section.title));
          if (section.body) article.append(el("p", "nu-guide-text", section.body));
          if (section.note) article.append(el("p", "nu-guide-text npc-note", section.note));
          if (section.copyable && section.body) {
            const copy = el("button", "nu-guide-link", "Copiar respuesta"); copy.type = "button";
            copy.onclick = async () => {
              try { await navigator.clipboard.writeText(section.copyText || section.body); copy.textContent = "Copiado"; }
              catch (_) { copy.textContent = "No se pudo copiar"; }
            };
            article.append(copy);
          }
        }
        for (const action of block.actions || []) {
          if (!action.url) continue;
          const link = el("a", "nu-guide-link", action.title || "Abrir recurso");
          link.href = action.url; link.target = "_blank"; link.rel = "noopener noreferrer";
          if (action.download) { link.download = action.filename || action.title || "recurso"; link.removeAttribute("target"); }
          article.append(link);
          if (action.description) article.append(el("small", "npc-note", action.description));
        }
        if (block.items?.length) {
          if (block.galleryTitle) article.append(el("h3", "", block.galleryTitle));
          const gallery = el("div", "nu-guide-gallery");
          const images = block.items.filter(item => item.src);
          for (const [index, item] of images.entries()) {
            const link = el("a", "nu-guide-image");
            link.href = item.src; link.target = "_blank"; link.rel = "noopener noreferrer";
            link.onclick = event => {
              if (typeof openMediaPreview !== "function") return;
              event.preventDefault();
              openMediaPreview(images.map(x => ({...x, mediaType:x.mediaType || "image", shareable:true})), index, 1, {productStyle:true});
            };
            const image = el("img"); image.src = item.src; image.alt = item.label || "Guía visual"; image.loading = "lazy";
            link.append(image, el("small", "", item.label || "Ver imagen")); gallery.append(link);
          }
          article.append(gallery);
        }
        container.append(article);
      }
    }
    if (guide.productId && id !== "box-colageno") {
      container.append(el("h2", "npc-heading", "Más del producto"));
      const list = el("div", "npc-sections");
      for (const [section, label] of [["faq","Uso y preguntas frecuentes"],["advice","Asesoramiento y cierre"],["docs","Documentos"],["publish","Para publicar"]]) {
        list.append(tile(label, products[guide.productId], () => openProduct(guide.productId, section)));
      }
      container.append(list);
    }
  }
  function open(id, origin = "iris", productId = null) {
    if (destinations[id]) {
      const back = origin === "iris" ? () => activateMainView("bot") : () => open("index", "content");
      return !!window.NuProductContent?.openSection(...destinations[id], back);
    }
    if (id !== "index" && !guides[id]) return false;
    locationState = {id, origin, productId};
    activateMainView("product-content");
    render(id);
    window.scrollTo({top:0, behavior:"auto"});
    return true;
  }
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-npg]");
    if (!button) return;
    event.preventDefault();
    open(button.dataset.npg, button.dataset.npgProduct ? "product" : "content", button.dataset.npgProduct || null);
  });
  window.NuProductGuides = {
    open,
    forProduct(id) { return Object.entries(guides).filter(([key,g]) => key !== "box-colageno" && g.productId === id).map(([key,g]) => ({id:key,title:g.title})); },
    has(id) { return id === "index" || !!guides[id] || !!destinations[id]; }
  };
})();
