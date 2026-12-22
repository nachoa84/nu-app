// Rutina 30 Días · UI core
// Iconos, avisos, navegación y utilidades visuales compartidas.
// Extraído de app.js sin cambiar la lógica de estado o desbloqueo.

const ICONS = {
  home: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5v8a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>`,
  homeFilled: `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="icon-fill" d="M2.6 10.9 12 3.2l9.4 7.7a1.4 1.4 0 0 1 .5 1.1v7.3a2 2 0 0 1-2 2h-5.6v-6.2H9.7v6.2H4.1a2 2 0 0 1-2-2V12a1.4 1.4 0 0 1 .5-1.1Z"/><path class="icon-cut" d="M9.7 21.3v-6.2h4.6v6.2"/></svg>`,
  calendar: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>`,
  calendarFilled: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect class="icon-fill" x="2.7" y="4.8" width="18.6" height="16.5" rx="3"/><path class="icon-cut" d="M7.7 3v4M16.3 3v4M3.7 9.5h16.6M7.5 13h.01M12 13h.01M16.5 13h.01M7.5 17h.01M12 17h.01"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.9a5.5 5.5 0 0 0-7.8 0L12 5.9l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.5l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8Z"/></svg>`,
  heartFilled: `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="icon-fill" d="M12 21.6 3.9 14A6.2 6.2 0 0 1 12 4.7 6.2 6.2 0 0 1 20.1 14L12 21.6Z"/></svg>`,
  bookmark: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4z"/></svg>`,
  bookmarkFilled: `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="icon-fill" d="M7.8 2h8.4A1.8 1.8 0 0 1 18 3.8v18.1l-6-4-6 4V3.8A1.8 1.8 0 0 1 7.8 2Z"/></svg>`,
  bot: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="6" width="16" height="12" rx="3"/><path d="M9 11h.01M15 11h.01M9 15h6M12 2v4"/></svg>`,
  botFilled: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect class="icon-fill" x="3" y="5" width="18" height="14" rx="4"/><path class="icon-cut" d="M9 10.8h.01M15 10.8h.01M9 15h6M12 1.8V5"/></svg>`,
  bell: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>`,
  check: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4 10-10"/></svg>`,
  checkCircleFilled: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="icon-fill" cx="12" cy="12" r="10"/><path class="icon-cut" d="m7.5 12.2 3 3 6-6.4"/></svg>`,
  arrow: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`,
  down: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`,
  back: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`,
  close: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></svg>`,
  share: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.3 10.8 7.4-4.5M8.3 13.2l7.4 4.5"/></svg>`,
  send: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 11 18-8-8 18-2-8-8-2Z"/><path d="m11 13 5-5"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4.8A1.8 1.8 0 0 1 10.8 3h2.4A1.8 1.8 0 0 1 15 4.8V7m2 0-.8 12.2A2 2 0 0 1 14.2 21H9.8a2 2 0 0 1-2-1.8L7 7"/><path d="M10 11v6M14 11v6"/></svg>`,
  search: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>`,
  folder: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4H10l2 2h6.5A2.5 2.5 0 0 1 21 8.5v9A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5v-11Z"/></svg>`,
  copy: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>`,
  play: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 7 8 5-8 5V7Z"/></svg>`,
  image: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="1.5"/><path d="m5 18 5-5 3.5 3.5 2.5-2.5 3 4"/></svg>`
};

// Fotogramas auténticos del día 1 de LumiSpa, extraídos una sola vez
// de sus respectivos videos. Evitan descargar MP4 para dibujar miniaturas.
// Play y Compartir siguen usando las rutas originales de cada video.
const LUMISPA_DAY1_VIDEO_POSTERS = new Map([
  ["/api/routine-assets/22f73d982f81c120a343a519c500e3cbff2ee58d459d32da411d91a741980781.mp4", "assets/lumispa-day1-video1.webp"],
  ["/api/routine-assets/ddc6b1d1d267224df9669489e45be281e4b931665c2d322ac86a64033dcbb81d.mp4", "assets/lumispa-day1-video2.webp"],
  ["/api/routine-assets/1cd00837ce9336c47f1cc45c1c34ec0009bb7742cf7d6450a530479898835459.mp4", "assets/lumispa-day1-video3.webp"],
  ["/api/routine-assets/d75afd44f2655a02b87df342e866cffec671b5732e352d75e49a160bfcbd00d6.mp4", "assets/lumispa-day1-video4.webp"]
]);

function resolveRoutineVideoPoster(src, explicitPoster = null) {
  const provided = String(explicitPoster || "").trim();
  if (provided) return provided;

  const rawSrc = String(src || "").trim();
  const cleanSrc = rawSrc.split(/[?#]/)[0];
  if (!cleanSrc) return null;

  const generatedPoster = typeof window !== "undefined"
    ? window.NuRoutineVideoPosters?.[cleanSrc]
    : null;
  if (generatedPoster) return generatedPoster;

  const pilotPoster = LUMISPA_DAY1_VIDEO_POSTERS.get(cleanSrc);
  if (pilotPoster) return pilotPoster;

  if (typeof days !== "undefined" && days) {
    for (const day of Object.values(days)) {
      const block = (day?.blocks || []).find(candidate => {
        if (
          candidate?.type !== "media" ||
          candidate?.mediaType !== "video"
        ) return false;

        const candidateSrc = String(candidate.src || "").split(/[?#]/)[0];
        return candidateSrc === cleanSrc;
      });

      if (block?.poster) return block.poster;
    }
  }

  if (
    /(?:^|\/)assets\/collagen\/day-\d+\//i.test(cleanSrc) &&
    /\.(mp4|mov|m4v|webm)$/i.test(cleanSrc)
  ) {
    return cleanSrc.replace(/\.(mp4|mov|m4v|webm)$/i, ".poster.jpg");
  }

  return null;
}

// Reemplaza un <video> sin poster por una <img> con su primer frame
// capturado a canvas, en cuanto haya un frame decodificado disponible.
// Uso: miniaturas pequeñas recortadas con border-radius/overflow:hidden
// (Favoritos, Materiales del día) donde no conviene dejar un <video> real
// — en Android Chrome ese <video> puede componerse en una superficie de
// decodificación de hardware que ignora el recorte CSS del contenedor y el
// frame asoma por fuera del recuadro redondeado, algo que no se reproduce
// en un navegador de escritorio (no usa esa vía de composición). Con una
// <img> normal el recorte es consistente en todos los motores.
function swapVideoForCapturedFrame(video, container) {
  const MAX_ATTEMPTS = 8;
  let attempts = 0;
  let scheduled = false;

  const isFrameBlack = ctx => {
    // Muestreo disperso (no todos los píxeles, por costo) para detectar un
    // frame realmente negro. En Android, drawImage() puede devolver negro
    // aunque loadeddata/seeked/requestVideoFrameCallback ya dispararon: la
    // superficie de decodificación de hardware todavía no sincronizó el
    // buffer legible por el momento en que se llama a drawImage.
    const { data, width, height } = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
    const stepPixels = Math.max(1, Math.floor((width * height) / 400));
    for (let p = 0; p < width * height; p += stepPixels) {
      const i = p * 4;
      if (data[i] > 14 || data[i + 1] > 14 || data[i + 2] > 14) return false;
    }
    return true;
  };

  const retry = () => {
    if (scheduled || attempts >= MAX_ATTEMPTS) return;
    scheduled = true;
    setTimeout(() => { scheduled = false; capture(); }, 150 * attempts);
  };

  const capture = () => {
    if (video.dataset.frameCaptured === "1") return;
    attempts += 1;
    if (!video.videoWidth || !video.videoHeight) return void retry();
    try {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      if (isFrameBlack(ctx)) return void retry();

      const dataUrl = canvas.toDataURL("image/jpeg", 0.82);

      const img = document.createElement("img");
      img.className = video.className;
      img.alt = video.getAttribute("alt") || "";
      img.loading = "lazy";
      img.decoding = "async";
      img.draggable = false;
      img.setAttribute("draggable", "false");
      img.addEventListener("dragstart", event => event.preventDefault());
      img.src = dataUrl;

      video.dataset.frameCaptured = "1";
      if (video.isConnected && video.parentNode === container) {
        container.replaceChild(img, video);
      }
      video.dispatchEvent(new CustomEvent("nu-frame-captured", { detail: { img } }));
    } catch (error) {
      // Frame no disponible todavía o canvas "tainted": se deja el <video>
      // como fallback, no es peor que el comportamiento previo.
    }
  };

  // requestVideoFrameCallback (Chrome/Android Chrome) avisa exactamente
  // cuando hay un frame presentado listo para leer — más confiable que
  // loadeddata/seeked solos, que en Android pueden disparar antes de que
  // el buffer esté sincronizado. Se usa si está disponible y además se
  // deja el resto como red de contención (con reintento por frame negro).
  if (typeof video.requestVideoFrameCallback === "function") {
    video.requestVideoFrameCallback(() => capture());
  }

  video.addEventListener("loadeddata", capture, { once: true });
  video.addEventListener("seeked", capture, { once: true });
  // preload="metadata" no garantiza que el navegador decodifique un frame
  // real (a veces solo conoce duración/dimensiones). Forzar un seek mínimo
  // hace que decodifique el frame en esa posición de forma confiable.
  video.addEventListener("loadedmetadata", () => {
    try {
      video.currentTime = Math.min(0.1, (video.duration || 1) / 2);
    } catch (error) {
      // Algunos navegadores no permiten seek hasta más adelante; el
      // listener de loadeddata sigue siendo el intento principal.
    }
  }, { once: true });
}

function ensureToastHost() {
  let host = document.getElementById("appToastHost");
  if (host) return host;

  host = document.createElement("div");
  host.id = "appToastHost";
  host.className = "toast-host";
  host.setAttribute("aria-live", "polite");
  host.setAttribute("aria-atomic", "false");
  document.body.appendChild(host);
  return host;
}

let activeToastElement = null;
let activeToastTimer = null;

function dismissActiveToast({ immediate = false } = {}) {
  if (activeToastTimer) {
    clearTimeout(activeToastTimer);
    activeToastTimer = null;
  }

  const current = activeToastElement;
  activeToastElement = null;

  if (!current) return;

  if (immediate) {
    current.remove();
    return;
  }

  current.classList.add("is-leaving");
  setTimeout(() => current.remove(), 170);
}

function toast(text, {
  type = "info",
  actionLabel = "",
  onAction = null,
  duration = 2400
} = {}) {
  const host = ensureToastHost();

  // Siempre hay un solo aviso visible. El nuevo reemplaza al anterior.
  dismissActiveToast({ immediate: true });

  const el = document.createElement("div");
  el.className = `toast toast-${type}`;

  const symbol = type === "success" ? "✓" : type === "error" ? "!" : "i";
  el.innerHTML = `
    <span class="toast-status" aria-hidden="true">${symbol}</span>
    <span class="toast-text"></span>
  `;
  el.querySelector(".toast-text").textContent = text;

  const dismiss = () => {
    if (activeToastElement !== el) return;
    dismissActiveToast();
  };

  if (actionLabel && typeof onAction === "function") {
    const action = document.createElement("button");
    action.type = "button";
    action.className = "toast-action";
    action.textContent = actionLabel;
    action.onclick = () => {
      if (activeToastElement !== el) return;
      dismissActiveToast({ immediate: true });
      onAction();
    };
    el.appendChild(action);
  }

  host.replaceChildren(el);
  activeToastElement = el;
  requestAnimationFrame(() => el.classList.add("is-visible"));
  activeToastTimer = setTimeout(dismiss, duration);
  return el;
}


function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;
}

function setupAnimatedDetails(details) {
  if (!details || details.dataset.nativeAnimated === "1") return;
  const summary = details.querySelector(":scope > summary");
  const body = details.querySelector(":scope > .native-details-body, :scope > .action-step-body");
  if (!summary || !body) return;

  details.dataset.nativeAnimated = "1";

  summary.addEventListener("click", event => {
    if (prefersReducedMotion() || !body.animate) return;
    event.preventDefault();
    if (details.dataset.animating === "1") return;

    details.dataset.animating = "1";
    body.style.overflow = "hidden";

    if (details.open) {
      const startHeight = Math.max(body.getBoundingClientRect().height, body.scrollHeight);
      const animation = body.animate(
        [
          { height: `${startHeight}px`, opacity: 1, transform: "translateY(0)" },
          { height: "0px", opacity: 0, transform: "translateY(-5px)" }
        ],
        { duration: 180, easing: "cubic-bezier(.4,0,.2,1)" }
      );
      animation.onfinish = () => {
        details.open = false;
        body.style.height = "";
        body.style.opacity = "";
        body.style.transform = "";
        body.style.overflow = "";
        delete details.dataset.animating;
      };
      animation.oncancel = animation.onfinish;
      return;
    }

    details.open = true;
    const endHeight = body.scrollHeight;
    const animation = body.animate(
      [
        { height: "0px", opacity: 0, transform: "translateY(-5px)" },
        { height: `${endHeight}px`, opacity: 1, transform: "translateY(0)" }
      ],
      { duration: 220, easing: "cubic-bezier(.22,.8,.24,1)" }
    );
    animation.onfinish = () => {
      body.style.height = "";
      body.style.opacity = "";
      body.style.transform = "";
      body.style.overflow = "";
      delete details.dataset.animating;
    };
    animation.oncancel = animation.onfinish;
  });
}

function setupNativePressState(element, ignoreSelector = "button, a, input, textarea, select") {
  if (!element || element.dataset.nativePress === "1") return;
  element.dataset.nativePress = "1";

  const release = () => element.classList.remove("is-native-pressed");
  element.addEventListener("pointerdown", event => {
    if (event.target.closest(ignoreSelector)) return;
    element.classList.add("is-native-pressed");
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach(type => {
    element.addEventListener(type, release);
  });
}

function setupNativeInteractionGuards() {
  const selector = ".resource-row, .favorite-content-row, .favorite-folder-card, .media-preview";

  document.addEventListener("contextmenu", event => {
    if (event.target.closest(selector)) event.preventDefault();
  });

  document.addEventListener("selectstart", event => {
    if (event.target.closest(selector)) event.preventDefault();
  });

  document.addEventListener("dragstart", event => {
    if (event.target.closest(selector)) event.preventDefault();
  });
}

function setButtonBusy(button, busy, label = "Preparando") {
  if (!button) return;

  if (busy) {
    if (!button.dataset.originalHtml) button.dataset.originalHtml = button.innerHTML;
    button.disabled = true;
    button.classList.add("is-busy");
    button.innerHTML = `<span class="button-spinner" aria-hidden="true"></span><span>${label}</span>`;
    return;
  }

  button.disabled = false;
  button.classList.remove("is-busy");
  if (button.dataset.originalHtml) {
    button.innerHTML = button.dataset.originalHtml;
    delete button.dataset.originalHtml;
  }
}

// Compartir MP4 sin descargas automáticas cuando expira el gesto del usuario.
// Mantenemos como máximo un archivo preparado en memoria; no precargamos videos.
let preparedRoutineVideoShare = null;

function setRoutineShareLabel(button, label) {
  if (!button) return;
  const text = button.querySelector("span");
  if (text) text.textContent = label;
  else button.textContent = label;
}

function routineVideoFilename(src) {
  const sourceName = decodeURIComponent(
    String(src).split("/").pop().split("?")[0]
  );
  return sourceName && sourceName.includes(".")
    ? sourceName
    : "rutina30-material.mp4";
}

async function shareRoutineVideo(src, triggerButton = null) {
  const cached = preparedRoutineVideoShare?.src === src
    ? preparedRoutineVideoShare
    : null;

  // Solo una segunda pulsación explícita puede activar la descarga alternativa.
  if (cached?.mode === "download") {
    const link = document.createElement("a");
    link.href = src;
    link.download = cached.name;
    link.target = "_blank";
    link.rel = "noopener";
    link.click();
    preparedRoutineVideoShare = null;
    setRoutineShareLabel(triggerButton, "Compartir");
    toast("Descarga iniciada", { type: "info" });
    return;
  }

  // Archivo preparado: llamar share() directamente en el nuevo gesto, sin fetch.
  if (cached?.mode === "share") {
    setButtonBusy(triggerButton, true, "Compartiendo");
    try {
      await navigator.share({ files: [cached.file] });
      toast("Compartir completado", { type: "success" });
    } catch (error) {
      if (error?.name !== "AbortError") {
        console.warn("No se pudo compartir el video preparado:", error);
        toast("No se pudo compartir. Intentá nuevamente.", { type: "error" });
      }
    } finally {
      setButtonBusy(triggerButton, false);
      setRoutineShareLabel(triggerButton, "Compartir");
    }
    return;
  }

  setButtonBusy(triggerButton, true, "Preparando");
  let nextLabel = "Compartir";
  try {
    const res = await fetch(src);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const blob = await res.blob();
    const file = new File(
      [blob],
      routineVideoFilename(src),
      { type: blob.type || "video/mp4" }
    );

    if (!navigator.share || !navigator.canShare?.({ files: [file] })) {
      preparedRoutineVideoShare = { src, name: file.name, mode: "download" };
      nextLabel = "Descargar video";
      toast(
        "Este dispositivo no admite compartir el MP4. Tocá Descargar video si querés guardarlo.",
        { type: "info", duration: 5000 }
      );
      return;
    }

    preparedRoutineVideoShare = { src, file, mode: "share" };

    // Una descarga lenta puede agotar la activación temporal requerida por share().
    if (navigator.userActivation?.isActive === false) {
      nextLabel = "Compartir ahora";
      toast("Video preparado. Tocá Compartir ahora.", { type: "info" });
      return;
    }

    try {
      await navigator.share({ files: [file] });
      toast("Compartir completado", { type: "success" });
    } catch (error) {
      if (error?.name === "AbortError") return;
      console.warn("El video está preparado, pero compartir requiere otro toque:", error);
      nextLabel = "Compartir ahora";
      toast("Video preparado. Tocá Compartir ahora.", { type: "info" });
    }
  } catch (error) {
    console.warn("No se pudo preparar el video para compartir:", error);
    toast("No se pudo preparar el video. Intentá nuevamente.", { type: "error" });
  } finally {
    setButtonBusy(triggerButton, false);
    setRoutineShareLabel(triggerButton, nextLabel);
  }
}

async function shareAsset(src, label, mediaType, triggerButton = null) {
  if (mediaType === "video") return shareRoutineVideo(src, triggerButton);
  setButtonBusy(triggerButton, true, "Preparando");

  try {
    const res = await fetch(src);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const blob = await res.blob();
    const ext = mediaType === "video" ? "mp4" : "jpg";

    const sourceName = decodeURIComponent(
      String(src)
        .split("/")
        .pop()
        .split("?")[0]
    );

    const fileName =
      sourceName && sourceName.includes(".")
        ? sourceName
        : `rutina30-material.${ext}`;

    const file = new File(
      [blob],
      fileName,
      { type: blob.type || (mediaType === "video" ? "video/mp4" : "image/jpeg") }
    );

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        // Compartimos únicamente el archivo. No enviamos title ni text,
        // para que "Historia X de X" no aparezca como leyenda.
        await navigator.share({ files: [file] });
        toast("Compartir completado", { type: "success" });
        return;
      } catch (error) {
        // Cancelar el menú de compartir no debe descargar ni abrir el archivo.
        if (error?.name === "AbortError") return;
        console.warn("El menú nativo de compartir falló. Se usa alternativa.", error);
      }
    }
  } catch (error) {
    console.warn("No se pudo preparar el archivo para compartir:", error);
  } finally {
    setButtonBusy(triggerButton, false);
  }

  try {
    const a = document.createElement("a");
    a.href = src;
    a.download = "";
    a.target = "_blank";
    a.rel = "noopener";
    a.click();

    toast("Se abrió el archivo para compartir o guardar", { type: "info", duration: 3200 });
  } catch (error) {
    toast("No se pudo abrir el archivo", { type: "error" });
  }
}

const MAIN_VIEW_ORDER = ["hoy", "recorrido", "suenos", "misrutinas", "perfil", "favoritos", "bot"];
const mainViewScrollPositions = new Map();
let activeNativePressElement = null;

function currentMainViewName() {
  const active = document.querySelector(".view.active");
  return active?.id?.replace(/^view-/, "") || document.body.dataset.activeView || "hoy";
}

function nativeViewDirection(fromView, toView) {
  const homeChildViews = new Set(["product-content", "rutina", "guia", "suplementos", "europa", "mindset"]);
  const fromNav = homeChildViews.has(fromView) ? "hoy" : fromView;
  const toNav = homeChildViews.has(toView) ? "hoy" : toView;
  const fromIndex = MAIN_VIEW_ORDER.indexOf(fromNav);
  const toIndex = MAIN_VIEW_ORDER.indexOf(toNav);
  if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return 0;
  return toIndex > fromIndex ? 1 : -1;
}

function animateNativeViewEnter(target, direction = 0) {
  if (!target || prefersReducedMotion() || !target.animate) return;

  const editorial = ["view-hoy","view-recorrido","view-suenos","view-perfil"].includes(target.id) && !target.classList.contains("day-open");
  const distance = direction === 0 ? 0 : (editorial ? 28 : 16) * direction;
  target.getAnimations?.().forEach(animation => {
    if (animation.id === "native-view-enter") animation.cancel();
  });

  const animation = target.animate(
    [
      { opacity: editorial ? .48 : .72, transform: `translate3d(${distance}px, ${editorial ? 8 : 3}px, 0)` },
      { opacity: 1, transform: "translate3d(0, 0, 0)" }
    ],
    {
      duration: editorial ? 340 : 210,
      easing: "cubic-bezier(.16,1,.3,1)",
      fill: "both"
    }
  );
  animation.id = "native-view-enter";
  document.body.classList.add("native-view-switching");
  const cleanup = () => {
    document.body.classList.remove("native-view-switching");
    target.style.opacity = "";
    target.style.transform = "";
    // fill: "both" keeps applying the animation's end frame (a no-op
    // translate3d(0,0,0), but still a real transform) after it finishes.
    // That silently gives the view a new containing block, so any
    // position:fixed element inside it (the Iris composer, "Hoy lo hice",
    // toasts, etc.) ends up positioned against the view instead of the
    // viewport. Cancel the animation so its effect is actually removed.
    animation.cancel();
  };
  animation.onfinish = cleanup;
  animation.oncancel = () => {
    document.body.classList.remove("native-view-switching");
    target.style.opacity = "";
    target.style.transform = "";
  };
}

function animateNativeNavSelection(button) {
  if (!button || prefersReducedMotion()) return;
  button.classList.remove("nav-just-activated");
  void button.offsetWidth;
  button.classList.add("nav-just-activated");
  window.setTimeout(() => button.classList.remove("nav-just-activated"), 280);
}

function releaseNativePressFeedback() {
  if (!activeNativePressElement) return;
  activeNativePressElement.classList.remove("native-press-active");
  activeNativePressElement = null;
}

function setupGlobalNativePressFeedback() {
  const selector = [
    "button:not(:disabled)",
    ".resource-row",
    ".favorite-day-tile",
    ".favorite-content-row",
    ".favorite-folder-card",
    ".bot-resource-card",
    ".native-day-progress-button",
    ".training-card-open",
    "a.v15-skool",
    "a.v15-tiktok-entry",
    "a.v15-resource-link"
  ].join(",");

  document.addEventListener("pointerdown", event => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const target = event.target.closest?.(selector);
    if (!target) return;
    releaseNativePressFeedback();
    activeNativePressElement = target;
    target.classList.add("native-press-active");
  }, { passive: true });

  ["pointerup", "pointercancel"].forEach(type => {
    document.addEventListener(type, releaseNativePressFeedback, { passive: true });
  });
  window.addEventListener("blur", releaseNativePressFeedback);
  window.addEventListener("scroll", releaseNativePressFeedback, { passive: true });
}

function activateMainView(view, { vibrate = false, animate = true } = {}) {
  // Older links to general supplement actions return to the product list.
  if (view === "suplementos-acciones") view = "suplementos";
  const previousLogicalView = currentMainViewName() === "hoy" && document.body.classList.contains("nu-routines-tab") ? "misrutinas" : currentMainViewName();
  const routinesTab = view === "misrutinas";
  const logicalView = routinesTab ? "misrutinas" : view;
  if (routinesTab) view = "hoy";
  document.body.classList.toggle("nu-routines-tab", routinesTab);
  const target = document.getElementById(`view-${view}`);
  if (!target) return;

  const previousView = currentMainViewName();
  const previousTarget = document.getElementById(`view-${previousView}`);
  const changingView = previousLogicalView !== logicalView;
  const direction = nativeViewDirection(previousLogicalView, logicalView);
  const navView = view === "mindset" ? "hoy" : routinesTab || ["product-content", "rutina", "suplementos", "europa"].includes(view) ? "misrutinas" : view === "guia" ? "recorrido" : ["favoritos","bot"].includes(view) ? "perfil" : view;
  const activeNav = document.querySelector(`.nav-btn[data-view="${navView}"]`);
  const navWasActive = activeNav?.classList.contains("active") === true;

  if (changingView && previousTarget) {
    mainViewScrollPositions.set(previousLogicalView, window.scrollY || 0);
  }

  if (vibrate && activeNav && !navWasActive && navigator.vibrate) {
    navigator.vibrate(8);
  }

  closeMediaPreview();
  document.body.dataset.activeView = view;

  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.view === navView);
  });
  updateNavigationVisuals();
  if (!navWasActive && activeNav) animateNativeNavSelection(activeNav);

  document.querySelectorAll(".view").forEach(section => {
    section.classList.toggle("active", section === target);
  });

  const restoreTop = mainViewScrollPositions.get(logicalView) || 0;
  window.scrollTo({ top: restoreTop, left: 0, behavior: "auto" });
  document.documentElement.scrollTop = restoreTop;
  document.body.scrollTop = restoreTop;

  if (changingView && animate) animateNativeViewEnter(target, direction);

  if (view === "rutina") renderDays();
  if (view === "suplementos") renderSupplements();
  if (view === "favoritos") renderFavorites();
  window.dispatchEvent(new CustomEvent("nu-main-view-change", { detail: { view } }));

  if (view === "bot") {
    const thread = document.getElementById("botThread");
    if (thread) thread.scrollTop = thread.scrollHeight;
  }
}

const NAV_LABELS = {
  hoy: "Inicio",
  recorrido: "Recorrido", misrutinas: "Contenido", suenos: "Mapa de sueños", perfil: "Perfil",
  rutina: "Rutina",
  favoritos: "Respuestas guardadas",
  bot: "Iris"
};

const NU_DREAM_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/></svg>';
const NAV_ICONS = {
  suenos: [NU_DREAM_ICON, NU_DREAM_ICON],
  hoy: [ICONS.home, ICONS.homeFilled],
  recorrido: ["<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5\"/></svg>","<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5\"/></svg>"], misrutinas: ["<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z\"/></svg>","<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z\"/></svg>"], perfil: ["<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"7\" r=\"4\"/><path d=\"M4 22v-2a8 8 0 0 1 16 0v2\"/></svg>","<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"7\" r=\"4\"/><path d=\"M4 22v-2a8 8 0 0 1 16 0v2\"/></svg>"],
  rutina: [ICONS.calendar, ICONS.calendarFilled],
  favoritos: [ICONS.bookmark, ICONS.bookmarkFilled],
  bot: [ICONS.bot, ICONS.botFilled]
};

function updateNavigationVisuals() {
  document.querySelectorAll(".nav-btn").forEach(btn => {
    const view = btn.dataset.view;
    const active = btn.classList.contains("active");
    const pair = NAV_ICONS[view] || ["", ""];
    btn.setAttribute("aria-label", NAV_LABELS[view] || view);
    btn.title = NAV_LABELS[view] || view;
    if(active) btn.setAttribute("aria-current","page"); else btn.removeAttribute("aria-current");
    btn.innerHTML = `
      <span class="nav-icon">${pair[active ? 1 : 0]}</span>
      <span>${NAV_LABELS[view] || ""}</span>
    `;
  });
}

function setupMainNavigation() {
  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.onclick = () => {
      if (
        ["hoy","misrutinas"].includes(btn.dataset.view) &&
        document.getElementById("view-hoy")?.classList.contains("day-open")
      ) {
        closeNativeDayView();
      }

      activateMainView(btn.dataset.view, { vibrate: true });
    };
  });

  const startDayButton = document.getElementById("startDayBtn");
  const restartButton = document.getElementById("restartBtn");
  const openRoutineButton = document.getElementById("openRoutineBtn");
  const routineBackButton = document.getElementById("routineBackBtn");
  const dayBackButton = document.getElementById("dailyNativeBackBtn");
  const dayProgressButton = document.getElementById("dailyNativeProgressBtn");

  if (startDayButton) startDayButton.onclick = startProgressive;
  if (restartButton) restartButton.onclick = startProgressive;
  if (openRoutineButton) openRoutineButton.onclick = () => activateMainView("rutina");
  if (routineBackButton) {
    routineBackButton.innerHTML = ICONS.back;
    routineBackButton.onclick = () => activateMainView(getActiveRoutineConfig().category === "supplements" ? "suplementos" : "misrutinas");
  }
  if (dayBackButton) {
    dayBackButton.innerHTML = ICONS.back;
    dayBackButton.onclick = () => {
      closeNativeDayView();
      if (getActiveRoutineConfig().category === "supplements") activateMainView("suplementos");
      else activateMainView("misrutinas");
    };
  }
  if (dayProgressButton) {
    dayProgressButton.innerHTML = ICONS.calendar;
    dayProgressButton.onclick = () => activateMainView("rutina");
  }
}

function setupScrollCollapse() {
  let ticking = false;
  let collapsed = document.body.classList.contains("is-scrolled");
  let suppressUntil = 0;

  const ENTER_THRESHOLD = 48;
  const EXIT_THRESHOLD = 4;
  const LAYOUT_SETTLE_MS = 220;

  const getScrollTop = () => Math.max(
    window.scrollY || 0,
    document.documentElement.scrollTop || 0
  );

  const setCollapsed = (nextCollapsed) => {
    if (nextCollapsed === collapsed) return;

    collapsed = nextCollapsed;
    suppressUntil = performance.now() + LAYOUT_SETTLE_MS;

    document.body.classList.toggle("is-scrolled", collapsed);
  };

  const update = () => {
    ticking = false;

    if (performance.now() < suppressUntil) return;

    const scrollTop = getScrollTop();

    if (!collapsed && scrollTop > ENTER_THRESHOLD) {
      setCollapsed(true);
    } else if (collapsed && scrollTop <= EXIT_THRESHOLD) {
      setCollapsed(false);
    }
  };

  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;

      ticking = true;
      requestAnimationFrame(update);
    },
    { passive: true }
  );

  update();
}

function closeActionSheet() {
  const sheet = document.getElementById("appActionSheet");
  if (sheet) sheet.remove();
}

function showActionSheet({
  title,
  message = "",
  actionLabel = "Confirmar",
  onConfirm
}) {
  closeActionSheet();

  const sheet = document.createElement("div");
  sheet.id = "appActionSheet";
  sheet.className = "app-action-sheet";
  sheet.innerHTML = `
    <div class="app-action-sheet-inner" role="dialog" aria-modal="true" aria-label="${title}">
      <div class="app-action-sheet-panel">
        <div class="app-action-sheet-icon" aria-hidden="true">${ICONS.trash}</div>
        <div class="app-action-sheet-copy">
          <strong>${title}</strong>
          ${message ? `<span>${message}</span>` : ""}
        </div>
        <div class="app-action-sheet-actions">
          <button type="button" class="app-action-sheet-cancel">Cancelar</button>
          <button type="button" class="app-action-sheet-action">${actionLabel}</button>
        </div>
      </div>
    </div>
  `;

  const action = sheet.querySelector(".app-action-sheet-action");
  const cancel = sheet.querySelector(".app-action-sheet-cancel");

  action.onclick = () => {
    closeActionSheet();
    if (navigator.vibrate) navigator.vibrate(12);
    onConfirm?.();
  };

  cancel.onclick = closeActionSheet;

  sheet.addEventListener("click", event => {
    if (event.target === sheet) closeActionSheet();
  });

  document.body.appendChild(sheet);
}

function ensureNetworkBanner() {
  let banner = document.getElementById("networkBanner");
  if (banner) return banner;

  banner = document.createElement("div");
  banner.id = "networkBanner";
  banner.className = "network-banner";
  banner.setAttribute("role", "status");
  banner.innerHTML = `<span class="network-banner-dot" aria-hidden="true"></span><span>Sin conexión · El contenido ya cargado sigue disponible.</span>`;
  document.body.appendChild(banner);
  return banner;
}

let networkWasOffline = !navigator.onLine;

function updateNetworkStatus({ announce = false } = {}) {
  const offline = !navigator.onLine;
  const banner = ensureNetworkBanner();
  document.body.classList.toggle("is-offline", offline);
  banner.classList.toggle("is-visible", offline);

  const status = document.querySelector(".bot-status");
  if (status) {
    status.innerHTML = `<i aria-hidden="true"></i>${offline ? "Sin conexión" : "En línea"}`;
  }

  if (announce) {
    if (offline) {
      toast("Estás sin conexión", { type: "info", duration: 3000 });
    } else if (networkWasOffline) {
      toast("Volviste a estar en línea", { type: "success" });
    }
  }

  networkWasOffline = offline;
}

window.addEventListener("offline", () => updateNetworkStatus({ announce: true }));
window.addEventListener("online", () => updateNetworkStatus({ announce: true }));

// Notification settings and push helpers live in notifications.js.

function setupInterfaceChrome() {
  setupHomeView();
  setupMainNavigation();
  updateNavigationVisuals();
  updateNetworkStatus();

  const search = document.getElementById("favoritesSearchBtn");
  if (search) {
    search.innerHTML = ICONS.search;
    search.onclick = openFavoritesSearch;
  }

  const botSend = document.querySelector(".bot-send");
  if (botSend) botSend.innerHTML = ICONS.send;

  const botClear = document.getElementById("botClearBtn");
  if (botClear) {
    botClear.innerHTML = ICONS.trash;
    botClear.onclick = () => {
      showActionSheet({
        title: "¿Limpiar conversación?",
        message: "Se eliminarán los mensajes de esta conversación en este dispositivo.",
        actionLabel: "Limpiar",
        onConfirm: () => resetBotConversation()
      });
    };
  }

  const activeNav = document.querySelector(".nav-btn.active");
  if (activeNav) {
    document.body.dataset.activeView = activeNav.dataset.view || "hoy";
  }

  updateNavigationVisuals();
}

function setupZoomGuards() {
  const preventGesture = event => {
    event.preventDefault();
  };

  // Safari/iOS expone estos eventos para los gestos de pellizco.
  ["gesturestart", "gesturechange", "gestureend"].forEach(type => {
    document.addEventListener(type, preventGesture, { passive: false });
  });

  // Respaldo para navegadores móviles que representan el pellizco
  // como un movimiento con dos o más contactos.
  document.addEventListener(
    "touchmove",
    event => {
      if (event.touches && event.touches.length > 1) {
        event.preventDefault();
      }
    },
    { passive: false }
  );
}

window.addEventListener("DOMContentLoaded", setupGlobalNativePressFeedback, { once: true });
