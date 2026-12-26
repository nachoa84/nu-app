/* Audios de demostración. La selección cambia según la fecha local. */
(function () {
  "use strict";
  const tracks = [
    {title: "Miedo a fracasar", src: "assets/mindset/01-miedo-a-fracasar.mp3", duration: 238},
    {title: "La confusión y el crecimiento", src: "assets/mindset/02-confusion-y-crecimiento.mp3", duration: 137},
    {title: "Escuchar tus deseos", src: "assets/mindset/03-escuchar-tus-deseos.mp3", duration: 200}
  ];
  const rates = [1, 1.25, 1.5];
  let rateIndex = 0;
  try { const saved = Number(localStorage.getItem("nu-mindset-rate")); if (rates.includes(saved)) rateIndex = rates.indexOf(saved); } catch {}
  const rateLabel = () => String(rates[rateIndex]).replace(".", ",") + "×";
  const dailyIndex = () => {
    const now = new Date();
    const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    return ((day % tracks.length) + tracks.length) % tracks.length;
  };
  let currentDay = dailyIndex(), playing = false, error = "", pageOpen = false, run = 0;
  const audio = new Audio();
  audio.preload = "metadata";
  audio.src = tracks[currentDay].src;
  audio.playbackRate = rates[rateIndex];
  const duration = () => Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : tracks[currentDay].duration;
  const format = seconds => { const n = Math.max(0, Math.floor(seconds || 0)); return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0"); };
  const icon = active => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="' + (active ? "M7 5h4v14H7z M14 5h4v14h-4z" : "M8 4l13 8-13 8z") + '"/></svg>';
  const headphones = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 14v-3a9 9 0 0 1 18 0v3M3 14h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H4a1 1 0 0 1-1-1zM21 14h-2a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1a1 1 0 0 0 1-1z"/></svg>';
  const barCount = 76;
  const waveform = () => Array.from({length: barCount}, (_, i) => {
    const x = i / (barCount - 1);
    const hill = (center, width, height) => height * Math.exp(-Math.pow((x - center) / width, 2));
    const amplitude = 0.08 + hill(0.13, 0.085, 0.42) + hill(0.34, 0.052, 0.16) + hill(0.54, 0.09, 0.51) + hill(0.88, 0.052, 0.91);
    return '<i style="--bar-height:' + (4 + 48 * Math.min(1, amplitude)).toFixed(1) + 'px;--bar-delay:' + (i * -0.045).toFixed(3) + 's"></i>';
  }).join("");
  function card() {
    return '<section id="nuMindsetHome" class="nmd-card' + (playing ? ' is-playing' : '') + '" aria-label="Mindset del día">' +
      '<div class="nmd-kicker"><span class="nmd-headphones">' + headphones + '</span>Mindset del día</div>' +
      '<div class="nmd-heading"><strong>' + tracks[currentDay].title + '</strong></div>' +
      '<p class="nmd-description">Maite Issa</p>' +
      '<div class="nmd-wave-panel"><div class="nmd-wave"><div class="nmd-bars" aria-hidden="true">' + waveform() + '</div>' +
      '<input type="range" data-nmd-seek min="0" max="' + duration() + '" step="0.1" value="' + (audio.currentTime || 0) + '" aria-label="Posición del audio"></div></div>' +
      '<div class="nmd-timeline"><div class="nmd-track" data-nmd-track><span></span></div><div class="nmd-times"><span data-nmd-time>0:00</span><span data-nmd-duration>' + format(duration()) + '</span></div></div>' +
      '<div class="nmd-controls"><button type="button" class="nmd-speed" data-nmd-speed aria-label="Velocidad de reproducción ' + rateLabel() + '">' + rateLabel() + '</button>' +
      '<button type="button" class="nmd-play" data-nmd-play aria-label="' + (playing ? "Pausar audio" : "Escuchar audio") + '" aria-pressed="' + playing + '">' + icon(playing) + '</button></div>' +
      (error ? '<p class="nmd-error" role="status">' + error + '</p>' : '') + '</section>';
  }
  function paint() {
    const el = document.getElementById("nuMindsetHome");
    if (!el) return;
    const time = audio.currentTime || 0, total = duration(), fraction = Math.max(0, Math.min(1, time / total));
    el.style.setProperty("--nmd-progress", (fraction * 100) + "%");
    const seek = el.querySelector("[data-nmd-seek]");
    if (seek) { seek.max = String(total); if (document.activeElement !== seek) seek.value = String(time); seek.setAttribute("aria-valuetext", format(time) + " de " + format(total)); }
    el.querySelectorAll(".nmd-bars i").forEach((bar, i) => bar.classList.toggle("is-passed", i / barCount < fraction));
    const timeEl = el.querySelector("[data-nmd-time]"), durationEl = el.querySelector("[data-nmd-duration]");
    if (timeEl) timeEl.textContent = format(time);
    if (durationEl) durationEl.textContent = format(total);
  }
  function refresh(focus = false) {
    const el = document.getElementById("nuMindsetHome");
    if (!el) return;
    el.outerHTML = card(); paint();
    if (focus) document.querySelector("#nuMindsetHome [data-nmd-play]")?.focus({preventScroll: true});
  }
  function stop(reset = false) {
    run++; audio.pause(); playing = false;
    if (reset) { try { audio.currentTime = 0; } catch {} }
  }
  function play() {
    error = "";
    if (audio.ended) audio.currentTime = 0;
    const token = ++run;
    playing = true; refresh(true);
    try {
      const pending = audio.play();
      if (pending && typeof pending.catch === "function") pending.catch(() => {
        if (token !== run) return;
        playing = false; error = "No se pudo reproducir el audio. Intentá nuevamente."; refresh();
      });
    } catch { playing = false; error = "No se pudo reproducir el audio. Intentá nuevamente."; refresh(); }
  }
  audio.addEventListener("timeupdate", paint);
  audio.addEventListener("loadedmetadata", paint);
  audio.addEventListener("ended", () => { playing = false; refresh(); });
  audio.addEventListener("error", () => { if (playing) { playing = false; error = "No se pudo cargar el audio. Intentá nuevamente."; refresh(); } });
  document.addEventListener("click", e => {
    if (e.target.closest?.("#nuMindsetHome [data-nmd-play]")) {
      if (playing) { stop(); refresh(true); } else play();
    } else if (e.target.closest?.("#nuMindsetHome [data-nmd-speed]")) {
      rateIndex = (rateIndex + 1) % rates.length; audio.playbackRate = rates[rateIndex];
      try { localStorage.setItem("nu-mindset-rate", String(rates[rateIndex])); } catch {}
      refresh(); document.querySelector("#nuMindsetHome [data-nmd-speed]")?.focus({preventScroll: true});
    } else {
      const track = e.target.closest?.("#nuMindsetHome [data-nmd-track]");
      if (track) { const rect = track.getBoundingClientRect(); if (rect.width) { audio.currentTime = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * duration(); paint(); } }
      else if (e.target.closest?.("[data-nmd-open]")) { if (typeof activateMainView === "function") activateMainView("mindset", {vibrate: true}); }
      else if (e.target.closest?.("[data-nmd-back]")) { if (typeof activateMainView === "function") activateMainView("hoy", {vibrate: true}); }
    }
  });
  document.addEventListener("input", e => {
    if (e.target.matches?.("#nuMindsetHome [data-nmd-seek]")) { audio.currentTime = Math.max(0, Math.min(duration(), Number(e.target.value))); paint(); }
  });
  function renderPage() {
    const host = document.getElementById("nmdPlayerHost");
    if (host && !host.querySelector("#nuMindsetHome")) host.innerHTML = card();
    paint();
  }
  function updateDay() {
    const next = dailyIndex();
    if (next === currentDay) return;
    stop(true); currentDay = next; error = ""; audio.src = tracks[currentDay].src; refresh();
    if (pageOpen) renderPage();
  }
  window.addEventListener("nu-main-view-change", e => {
    if (e.detail?.view === "mindset") {
      const entering = !pageOpen; pageOpen = true; updateDay(); renderPage();
      if (entering) { window.scrollTo({top: 0, behavior: "auto"}); document.getElementById("nmdPageTitle")?.focus({preventScroll: true}); }
    } else if (pageOpen) {
      pageOpen = false; stop(true); error = ""; document.getElementById("nmdPlayerHost")?.replaceChildren();
      if (e.detail?.view === "hoy") requestAnimationFrame(() => document.querySelector("[data-nmd-open]")?.focus({preventScroll: true}));
    }
  });
  window.addEventListener("pagehide", () => stop(true));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") updateDay(); });
  window.NuMindsetDaily = {card};
  const placeholder = document.getElementById("nuMindsetHome");
  if (placeholder) { placeholder.outerHTML = card(); paint(); }
  setInterval(updateDay, 60000);
})();
