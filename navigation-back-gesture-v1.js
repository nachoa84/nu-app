(() => {
  "use strict";

  // App navigation uses both full views and local screens with their own back buttons.
  const stack = [];
  let current = "hoy";
  let goingBack = false;
  let touch = null;
  let lastGesture = 0;
  const marker = "nuAppNavigationGuard";

  function logicalView(view) {
    return view === "hoy" && document.body.classList.contains("nu-routines-tab") ? "misrutinas" : view;
  }

  function visible(node) {
    return !!node && !node.disabled && !node.hidden && node.getClientRects().length > 0 &&
      getComputedStyle(node).visibility !== "hidden";
  }

  function activeView() {
    return document.querySelector(".view.active");
  }

  function localBackButton() {
    const view = activeView();
    if (!view) return null;
    const selectors = [
      ".v15-top button[aria-label='Volver']",
      ".v15-lesson-top button[aria-label='Volver']",
      ".nu-trip-lesson-top button[aria-label='Volver al Viaje de Éxito']",
      ".npc-back",
      "#dailyNativeBackBtn", "#routineBackBtn", "#guideBackBtn",
      "#europeBackBtn", "#supplementsBackBtn",
      ".app-page-header button[aria-label^='Volver']"
    ];
    for (const selector of selectors) {
      const button = Array.from(view.querySelectorAll(selector)).find(visible);
      if (button) return button;
    }
    return null;
  }

  function returnToPrevious() {
    if (goingBack) return false;
    goingBack = true;
    try {
      // Viewers own their history and cleanup.
      if (document.querySelector(".iris-ficha-viewer")) {
        window.IrisFichaViewer?.close();
        return true;
      }
      const preview = document.getElementById("mediaPreview");
      if (preview && !preview.hidden && typeof closeMediaPreview === "function") {
        closeMediaPreview("right");
        return true;
      }
      const dialogs = Array.from(document.querySelectorAll("dialog[open]"));
      const dialog = dialogs[dialogs.length - 1];
      if (dialog) {
        if (typeof dialog.requestClose === "function") dialog.requestClose();
        else if (dialog.dispatchEvent(new Event("cancel", { cancelable: true }))) dialog.close();
        return true;
      }
      const button = localBackButton();
      if (button) {
        button.click();
        return true;
      }
      if (stack.length && typeof activateMainView === "function") {
        const previous = stack.pop();
        activateMainView(previous);
        current = logicalView(previous);
        return true;
      }
      return false;
    } finally {
      goingBack = false;
    }
  }

  window.addEventListener("nu-main-view-change", event => {
    const next = logicalView(event.detail.view);
    if (next === current) return;
    let forward = false;
    if (goingBack) {
      if (stack[stack.length - 1] === next) stack.pop();
    } else {
      if (stack[stack.length - 1] === next) stack.pop();
      else { stack.push(current); forward = true; }
      if (stack.length > 40) stack.shift();
    }
    current = next;
    if (forward) {
      installGuard();
      const state = history.state || {};
      if (state[marker] === "inside" && !state.irisFichaViewer && !state.nuappOverlay) {
        try { history.pushState({ ...state, nuAppView: next }, "", location.href); }
        catch (_) { /* Navigation still works through the app's back buttons. */ }
      }
    }
  });

  // Add a single in-app history boundary after a user interaction. This lets
  // browser Back and the platform edge gesture reach the same navigation.
  function installGuard() {
    if (!window.history?.pushState) return;
    const state = history.state || {};
    if (state.irisFichaViewer || state.nuappOverlay) return;
    if (state[marker] === "inside") return;
    if (state[marker] === "base") {
      try {
        history.pushState({ ...state, [marker]: "inside" }, "", location.href);
      } catch (_) { /* Some embedded browsers restrict history changes. */ }
      return;
    }
    try {
      history.replaceState({ ...state, [marker]: "base" }, "", location.href);
      history.pushState({ ...state, [marker]: "inside" }, "", location.href);
    } catch (_) { /* Some embedded browsers restrict history changes. */ }
  }

  window.addEventListener("popstate", event => {
    if (!event.state?.[marker] || event.state.irisFichaViewer || event.state.nuappOverlay) return;
    // Overlay listeners also handle popstate; let them close their own layer.
    const preview = document.getElementById("mediaPreview");
    if (document.querySelector(".iris-ficha-viewer") || (preview && !preview.hidden)) return;
    if (Date.now() - lastGesture >= 500) returnToPrevious();
  }, true);
  document.addEventListener("pointerdown", installGuard, { passive: true, capture: true });
  document.addEventListener("keydown", installGuard, { capture: true });
  document.addEventListener("touchstart", installGuard, { passive: true, capture: true });

  // Some browsers expose edge swipes as touch events instead of history Back.
  // Only claim a horizontal gesture after it clearly starts at the left edge.
  const excluded = "input, textarea, select, [contenteditable], [role='slider'], " +
    "[data-journey-slide], .v15-unlock-track, video, audio, canvas, " +
    ".media-preview-stage, .nu-dream-wall, [draggable='true']";
  document.addEventListener("touchstart", event => {
    touch = null;
    if (event.touches.length !== 1) return;
    const point = event.touches[0];
    const blocked = event.target.closest?.(excluded);
    if (point.clientX > 28 || (blocked && !blocked.closest(".iris-ficha-viewer"))) return;
    touch = { x: point.clientX, y: point.clientY, claimed: false };
  }, { passive: true });
  document.addEventListener("touchmove", event => {
    if (!touch || event.touches.length !== 1) { touch = null; return; }
    const point = event.touches[0];
    const dx = point.clientX - touch.x;
    const dy = point.clientY - touch.y;
    if (!touch.claimed && Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) {
      touch = null;
      return;
    }
    if (dx > 14 && dx > Math.abs(dy) * 1.6 && event.cancelable) {
      event.preventDefault();
      touch.claimed = event.defaultPrevented;
    }
  }, { passive: false });
  document.addEventListener("touchend", event => {
    const gesture = touch;
    touch = null;
    if (!gesture?.claimed || !event.changedTouches.length) return;
    const point = event.changedTouches[0];
    const dx = point.clientX - gesture.x;
    const dy = point.clientY - gesture.y;
    if (dx < 70 || dx < Math.abs(dy) * 1.6 || Date.now() - lastGesture < 500) return;
    if (returnToPrevious()) {
      lastGesture = Date.now();
      if (event.cancelable) event.preventDefault();
    }
  }, { passive: false });
  document.addEventListener("touchcancel", () => { touch = null; }, { passive: true });
})();
