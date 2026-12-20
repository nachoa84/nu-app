function renderSupplements() {
  const root = document.getElementById("supplementsRoot");
  if (!root) return;
  root.replaceChildren();
  const products = document.createElement("section");
  products.className = "supplement-products";
  products.innerHTML = '<h2>Elegí tu suplemento</h2>';
  const cards = document.createElement("div");
  cards.className = "home-routines supplement-routines";
  Object.values(ROUTINE_CATALOG).filter(config => config.category === "supplements").forEach(config => {
    const card = createFixedRoutineCardV92b(config);
    const cover = config.cover;
    const image = card.querySelector(".home-routine-cover img");
    if (image && cover) image.src = cover;
    if (config.id === "colageno-10") {
      card.querySelector(".home-routine-heading h2").textContent = "Colágeno · 10 días";
    }
    card.querySelector(".home-routine-continue").setAttribute("aria-label", "Explorar contenido de " + config.title);
    const state = getRoutineCardStateV92b(config);
    const replay = window.NuRoutineReplayV1?.state(config.id);
    let completed = 0;
    if (replay) completed = replay.completedDays.length;
    else for (let day = 1; day <= config.totalDays; day++) {
      if (localStorage.getItem(window.NuProductStorage.completeKey(config.id, day)) === "1") completed++;
    }
    const percent = Math.round(completed / config.totalDays * 100);
    card.querySelector(".home-routine-day").textContent = replay
      ? `Día ${replay.currentDay} de ${config.totalDays}`
      : `${completed} de ${config.totalDays} días completados`;
    card.querySelector(".home-routine-percent").textContent = `${percent}%`;
    card.querySelector(".home-routine-progress span").style.width = `${percent}%`;
    card.querySelector(".home-routine-continue span").textContent = !replay && completed === config.totalDays
      ? "Ver programa completado" : `Ver día ${replay?.currentDay || Math.min(Number(state.currentDay || 1), config.totalDays)}`;
    cards.appendChild(card);
  });
  products.appendChild(cards);
  root.append(products);
  document.getElementById("supplementsBackBtn").onclick = () => activateMainView("misrutinas");
}

// The home placeholder becomes the entrance to the section, without moving existing programs.
const createPharmanexCover = createUpcomingPharmanexCardV123;
createUpcomingPharmanexCardV123 = function createSupplementsEntry() {
  const card = createPharmanexCover();
  card.removeAttribute("aria-disabled");
  card.classList.remove("home-routine-card-placeholder");
  card.querySelector(".home-routine-day").remove();
  const button = document.createElement("button");
  button.type = "button";
  button.className = "home-routine-continue";
  button.innerHTML = '<span>Explorar contenido</span><span aria-hidden="true">→</span>';
  button.setAttribute("aria-label", "Explorar contenido de Suplementos");
  button.onclick = () => activateMainView("suplementos");
  card.querySelector(".home-routine-placeholder-label").replaceWith(button);
  return card;
};

function createSupplementCompletion() {
  const routineId = getActiveRoutineId();
  const day = Number(selectedDay);
  const totalDays = getActiveRoutineConfig().totalDays;
  const userId = getRoutineProfile()?.userId;
  const card = document.createElement("div");
  card.className = "complete-card supplement-completion";
  card.setAttribute("aria-live", "polite");
  const showDone = () => {
    card.classList.add("done");
    card.innerHTML = `<div class="complete-done-copy"><h3><span class="complete-done-inline-check" aria-hidden="true">${ICONS.check}</span><span>${day === totalDays ? "Programa completado" : "Día completado"}</span></h3><p>Tu avance quedó registrado.</p></div>`;
  };
  const replay = window.NuRoutineReplayV1?.state(routineId);
  if (replay) {
    if (replay.completedDays.includes(day)) { showDone(); return card; }
    if (day !== Number(replay.currentDay)) {
      card.innerHTML = "<h3>Material disponible</h3><p>Podés consultarlo en cualquier momento. Para avanzar en esta vuelta, completá el día actual.</p>";
      return card;
    }
    const button = document.createElement("button");
    button.type = "button";
    button.className = "primary complete-day-btn";
    button.textContent = "Marcar como hecho";
    button.onclick = async () => {
      button.disabled = true;
      try {
        await window.NuRoutineReplayV1.complete(routineId, day);
        if (card.isConnected) showDone();
        renderSupplements();
        renderDays();
      } catch (error) { button.disabled = false; toast(error.message); }
    };
    card.append(button);
    return card;
  }
  if (isDayComplete(day)) { showDone(); return card; }
  if (isPreviewMode && day > Number(getRoutineState().currentDay || 1)) {
    card.className = "supplement-preview-card";
    card.innerHTML = '<h3>Vista previa del día</h3><p>Podés recorrer estos materiales. El avance se habilita cuando llegue este día de la rutina.</p>';
    return card;
  }
  const button = document.createElement("button");
  button.type = "button";
  button.className = "primary complete-day-btn";
  button.textContent = "Marcar como hecho";
  const feedback = document.createElement("span");
  feedback.className = "supplement-completion-feedback";
  feedback.setAttribute("role", "status");
  button.onclick = async () => {
    button.disabled = true;
    feedback.textContent = "Guardando…";
    try {
      if (!window.BackendAPI || !userId) throw new Error("No se pudo guardar. Revisá tu conexión e intentá de nuevo.");
      const state = await window.BackendAPI.completeProductRoutineDay(routineId, day);
      if (state?.userId !== userId || !state.routines?.[routineId]?.completedDays?.includes(day)) {
        throw new Error("No se pudo confirmar el avance. Intentá de nuevo.");
      }
      // The API publishes canonical per-product state before returning. No optimistic writes.
      if (getRoutineProfile()?.userId !== userId) return;
      if (card.isConnected) showDone();
      renderSupplements();
      if (getActiveRoutineId() === routineId) renderDays();
    } catch (error) {
      feedback.textContent = error.message === "Rutina no válida."
        ? "El servidor todavía no reconoce este suplemento. Reiniciá Nu App y volvé a intentar."
        : error.message || "No se pudo guardar. Intentá de nuevo.";
      button.disabled = false;
    }
  };
  const action = document.createElement("div");
  action.className = "supplement-completion-action";
  action.append(button, feedback);
  card.appendChild(action);
  return card;
}

window.addEventListener("product-routines-state-updated", () => {
  if (document.body.dataset.activeView === "suplementos") renderSupplements();
});
