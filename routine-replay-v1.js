// Vueltas de repaso: estado separado del primer recorrido confirmado.
(() => {
  "use strict";
  let userId = null;
  let states = {};
  let pending = null;
  const profileId = () => window.BackendAPI?.getProfile?.()?.userId || null;
  const publish = () => window.dispatchEvent(new Event("nu-routine-replay-updated"));

  async function refresh() {
    const id = profileId();
    if (!id) return null;
    if (pending && id === userId) return pending;
    if (id !== userId) { userId = id; states = {}; }
    pending = (async () => {
      const response = await fetch(`/api/routine-replay/state/${encodeURIComponent(id)}`, {
        credentials: "same-origin", cache: "no-store"
      });
      if (!response.ok) throw new Error("No se pudo cargar la nueva vuelta.");
      const payload = await response.json();
      if (profileId() !== id || payload.userId !== id) return null;
      states = payload.states || {};
      publish();
      return states;
    })().finally(() => { pending = null; });
    return pending;
  }

  async function complete(routineId, day) {
    if (pending) await pending;
    const id = profileId();
    if (!id || !states[routineId] || Number(states[routineId].currentDay) !== Number(day)) {
      throw new Error("Actualizá el progreso e intentá de nuevo.");
    }
    const response = await fetch("/api/routine-replay/complete", {
      method: "POST", credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: id, routineId, day })
    });
    if (!response.ok) throw new Error("No se pudo guardar el día. Intentá de nuevo.");
    const payload = await response.json();
    if (profileId() !== id || payload.userId !== id || payload.routineId !== routineId) return null;
    states[routineId] = payload.state;
    publish();
    return payload.state;
  }

  window.NuRoutineReplayV1 = {
    state: routineId => profileId() === userId ? states[routineId] || null : null,
    refresh, complete
  };
  for (const event of ["backend-state-updated", "product-routines-state-updated", "routine-profile-updated"]) {
    window.addEventListener(event, () => refresh().catch(console.warn));
  }
  window.addEventListener("DOMContentLoaded", () => refresh().catch(console.warn));
  window.addEventListener("nu-routine-replay-updated", () => {
    if (typeof renderRoutineCardsV92a === "function") renderRoutineCardsV92a();
    if (document.body.dataset.activeView === "rutina" && typeof renderDays === "function") renderDays();
    if (document.body.dataset.activeView === "suplementos" && typeof renderSupplements === "function") renderSupplements();
  });
})();
