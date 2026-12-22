(() => {
  "use strict";
  const icons = {
    business: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2"/>',
    document: '<path d="M6 3h8l5 5v13H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v6h5M8 13h7M8 17h7"/>',
    tools: '<path d="M14 6a5 5 0 0 0-6 6L3.8 16.2a2.8 2.8 0 0 0 4 4L12 16a5 5 0 0 0 6-6l-3 3-4-4 3-3Z"/>'
  };
  const topics = [
    { id: "inicio-negocio", title: "Inicio y negocio", description: "Primeros pasos para desarrollar tu negocio.", icon: "business", tone: "blue" },
    { id: "tramites-informacion", title: "Trámites", description: "Gestiones y documentación por mercado.", icon: "document", tone: "peach" },
    { id: "herramientas", title: "Herramientas", description: "Aplicaciones y funciones de la plataforma.", icon: "tools", tone: "mint" }
  ];
  function welcome() {
    const section = document.createElement("section");
    section.className = "iris-welcome";
    section.setAttribute("aria-label", "Inicio de Iris");
    section.innerHTML = `
      <h2>Hola, ¿en qué te ayudo?</h2>
      <div class="iris-suggestions" aria-label="Preguntas sugeridas"></div>
      <div class="iris-topics-heading"><h3>Temas populares</h3><button type="button" class="iris-see-all">Ver todos</button></div>
      <div class="iris-topic-list" aria-label="Temas populares"></div>`;
    const suggestions = section.querySelector(".iris-suggestions");
    [["Ficha Collagen+", "ficha técnica collagen+"], ["Cómo usar LumiSpa", "como usar lumispa"]].forEach(([label, query]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "iris-suggestion";
      button.textContent = label;
      button.onclick = () => { if (typeof botAsk === "function") botAsk(query); };
      suggestions.appendChild(button);
    });
    section.querySelector(".iris-see-all").onclick = () => window.openBotQuickAccess?.();
    const list = section.querySelector(".iris-topic-list");
    topics.forEach(topic => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "iris-topic-card";
      button.innerHTML = `<span class="iris-topic-icon iris-tone-${topic.tone}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[topic.icon]}</svg></span><strong>${topic.title}</strong><small>${topic.description}</small>`;
      button.onclick = () => window.openBotQuickAccess?.(topic.id);
      list.appendChild(button);
    });
    return section;
  }
  window.NuIrisPastel = { welcome };
})();