(() => {
  "use strict";
  const search = document.getElementById("search");
  const category = document.getElementById("category");
  const filters = document.querySelectorAll("[data-lang]");
  const count = document.getElementById("count");
  const results = document.getElementById("results");
  const more = document.getElementById("more");
  const labels = { "es-AR": "Argentina · Español", it: "Italiano", en: "Inglés", pt: "Portugués" };
  let documents = [];
  let language = "all";
  let shown = 30;

  const normalize = value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const element = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  };

  function render() {
    const query = normalize(search.value.trim());
    const selectedCategory = category.value;
    const filtered = documents.filter(doc =>
      (language === "all" || doc.language === language) &&
      (selectedCategory === "all" || doc.category === selectedCategory) &&
      normalize(`${doc.title} ${doc.category} ${labels[doc.language]}`).includes(query)
    );
    const fragment = document.createDocumentFragment();
    for (const doc of filtered.slice(0, shown)) {
      const card = element("article", undefined, "card");
      const title = element("h2", doc.title);
      const meta = element("div", `${labels[doc.language]} · ${doc.category}`, "meta");
      if (doc.availabilityNote) meta.append(element("span", ` · ${doc.availabilityNote}`));
      const actions = element("div", undefined, "actions");
      const view = element("a", "Ver ficha");
      view.href = doc.url;
      view.target = "_blank";
      view.rel = "noopener noreferrer";
      const download = element("a", "Descargar PDF");
      download.href = doc.url;
      download.download = doc.url.split("/").pop();
      actions.append(view, download);
      card.append(title, meta, actions);
      fragment.append(card);
    }
    results.replaceChildren(fragment);
    count.textContent = `${filtered.length} ${filtered.length === 1 ? "ficha disponible" : "fichas disponibles"}`;
    if (!filtered.length) results.append(element("p", "No encontramos fichas con esos filtros. Probá con otro nombre o idioma.", "empty"));
    more.hidden = filtered.length <= shown;
  }

  filters.forEach(button => button.addEventListener("click", () => {
    language = button.dataset.lang;
    filters.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    shown = 30;
    render();
  }));
  search.addEventListener("input", () => { shown = 30; render(); });
  category.addEventListener("change", () => { shown = 30; render(); });
  more.addEventListener("click", () => { shown += 30; render(); });

  fetch("/fichas-tecnicas-catalog.json?v=2")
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
      render();
    })
    .catch(() => { count.textContent = "No pudimos cargar las fichas. Volvé a intentar más tarde."; });
})();
