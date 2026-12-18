(() => {
  const splash = document.getElementById("appSplash");
  const video = document.getElementById("nuSplashVideo");

  if (!splash) return;

  // La PWA instalada ya tiene una pantalla de arranque del sistema.
  const standalone = window.matchMedia?.("(display-mode: standalone)")?.matches || window.navigator.standalone === true;
  if (standalone) {
    splash.remove();
    return;
  }

  // V122 · La intro se muestra una sola vez por sesión de la app.
  // Al volver desde segundo plano, sessionStorage conserva esta marca.
  const sessionKey = "nuapp:intro-shown:v122";
  let introShown = false;
  try {
    introShown = window.sessionStorage.getItem(sessionKey) === "1";
    if (!introShown) window.sessionStorage.setItem(sessionKey, "1");
  } catch (error) {
    introShown = false;
  }

  if (introShown) {
    video?.pause?.();
    splash.remove();
    return;
  }

  let brandShown = false;
  let exitStarted = false;
  const timers = new Set();

  const later = (callback, delay) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      callback();
    }, delay);
    timers.add(id);
    return id;
  };

  const removeSplash = () => {
    if (!splash.isConnected) return;
    splash.style.pointerEvents = "none";
    splash.remove();
    timers.forEach(id => window.clearTimeout(id));
    timers.clear();
  };

  const startExit = () => {
    if (exitStarted || !splash.isConnected) return;
    exitStarted = true;

    splash.classList.add("is-content-exiting");

    later(() => {
      splash.classList.add("is-background-exiting");
      splash.style.pointerEvents = "none";
      later(removeSplash, 200);
    }, 280);
  };

  const showBrand = () => {
    if (brandShown || !splash.isConnected) return;
    brandShown = true;

    splash.classList.add("is-nu-written");
    later(startExit, 1350);
  };

  const usePoster = () => {
    splash.classList.add("use-poster");
    showBrand();
  };

  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  if (reducedMotion) {
    usePoster();
  } else if (video) {
    video.addEventListener("ended", showBrand, { once: true });
    video.addEventListener("error", usePoster, { once: true });

    const playAttempt = video.play();
    if (playAttempt && typeof playAttempt.catch === "function") {
      playAttempt.catch(usePoster);
    }

    // Safari/Android safety: never wait forever for media events.
    later(showBrand, 4300);
  } else {
    // Keep the original intro duration; the new vector mark reveals in CSS.
    later(showBrand, 3734);
  }

  // Absolute safety: an invisible splash can never block Home.
  later(removeSplash, 6200);
})();
