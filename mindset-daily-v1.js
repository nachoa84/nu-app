/* Original daily reflections for Nu App. Device speech is used until recordings are provided. */
(function () {
  "use strict";
  const reflections = [
    ["Constancia en días difíciles", "Hay días en los que la energía no acompaña. En esos días, elegí una acción pequeña que puedas terminar. Una conversación, una página o diez minutos de práctica también cuentan. Mirá tu semana y pensá qué hábito podrías sostener incluso cuando tengas poco tiempo.", "¿Qué acción pequeña podés sostener hoy?"],
    ["Animarte a empezar", "Esperar a sentirte completamente preparada puede dejar una buena idea sin empezar. Elegí el primer paso que sea fácil de corregir. Hacelo hoy y observá qué aprendés. La confianza puede crecer mientras practicás.", "¿Cuál es tu primer paso?"],
    ["Escuchar de verdad", "En una conversación, dejá un momento de silencio antes de responder. Preguntá qué necesita la otra persona y escuchá su respuesta completa. Podés repetir lo que entendiste para comprobarlo. Esa atención ayuda a construir una relación más clara.", "¿A quién podés escuchar con más atención?"],
    ["Aprender del rechazo", "Un no puede doler y también darte información. Permitite sentirlo sin sacar conclusiones sobre tu valor. Si hay confianza, preguntá qué influyó en la decisión. Respetá la respuesta y elegí cómo seguir con tu día.", "¿Qué aprendizaje podés rescatar de un no?"],
    ["Metas que se pueden vivir", "Una meta se vuelve más clara cuando la conectás con algo importante para vos. Escribí qué querés lograr y por qué te importa. Después elegí una acción para esta semana. Revisá el avance y ajustá el plan cuando lo necesites.", "¿Qué paso acerca tu meta a esta semana?"],
    ["Reconocer tus avances", "A veces miramos solamente lo que falta. Tomá un momento para recordar algo que hiciste bien esta semana. Nombrá el esfuerzo que hubo detrás y qué aprendiste. Reconocerlo puede ayudarte a repetir lo que te sirvió.", "¿Qué avance querés reconocer hoy?"],
    ["Liderar con ejemplo", "Tu equipo observa cómo actuás cuando las cosas se complican. Cumplí los compromisos que asumís y avisá a tiempo si necesitás cambiar algo. Preguntá qué apoyo necesita cada persona. El liderazgo cotidiano también se construye en esos detalles.", "¿Qué compromiso podés cumplir hoy?"],
    ["Cuidar tu diálogo interno", "Prestá atención a las palabras que usás cuando algo sale mal. Probá describir el error con precisión y sin insultarte. Preguntate qué podrías hacer distinto la próxima vez. Hablarte con respeto deja más espacio para aprender.", "¿Cómo reformularías una crítica que te hacés?"],
    ["Organizar tu atención", "Elegí una tarea importante antes de abrir todas tus conversaciones. Reservá un rato breve para dedicarle atención. Si aparece otra idea, anotala y volvé a la tarea. Al terminar, decidí cuál es el siguiente paso.", "¿Qué merece hoy un rato de atención?"],
    ["Hablar con claridad", "Antes de explicar una idea, pensá qué necesita saber la otra persona. Usá palabras sencillas y compartí un ejemplo concreto. Hacé una pausa para preguntar si quedó claro. Una buena explicación deja espacio para conversar.", "¿Qué idea podrías explicar en una frase?"],
    ["Pedir ayuda", "Identificá qué parte de una tarea te está costando. Buscá a alguien que pueda orientarte y hacé una pregunta específica. Contá qué intentaste hasta ahora. Pedir apoyo también es una forma de avanzar con responsabilidad.", "¿Qué ayuda concreta necesitás?"],
    ["Paciencia con el proceso", "Hay habilidades que requieren muchas repeticiones. Compará tu práctica de hoy con la de hace un tiempo. Elegí un detalle para mejorar y repetilo sin apurarte. Permitite ajustar las expectativas mientras aprendés.", "¿Qué habilidad querés seguir practicando?"],
    ["Conversaciones sin presión", "Cuando compartas una propuesta, preguntá primero si la otra persona quiere conocerla. Explicá lo que sabés y reconocé lo que necesitás verificar. Dejá que decida con tranquilidad. Una relación respetuosa puede continuar cualquiera sea su respuesta.", "¿Cómo darías espacio para decidir?"],
    ["Gratitud concreta", "Recordá a alguien que haya facilitado tu día. Pensá en el gesto específico que valoraste. Si querés, enviá un mensaje breve contándole qué significó para vos. La gratitud se vuelve más cercana cuando tiene un nombre y un motivo.", "¿A quién te gustaría agradecer?"],
    ["Volver después de una pausa", "Si dejaste una tarea pendiente, revisá qué te impidió continuar. Reducí el próximo paso hasta que resulte posible. Retomá desde donde estás y ajustá tu expectativa. Una pausa puede enseñarte cómo organizarte mejor.", "¿Qué podés retomar de manera sencilla?"],
    ["Confianza en la práctica", "Recordá una ocasión en la que aprendiste algo que al principio parecía difícil. Identificá qué práctica te ayudó. Aplicá una parte de ese método a tu desafío actual. La experiencia acumulada puede darte una base para intentarlo.", "¿Qué experiencia previa te puede ayudar?"],
    ["Acompañar sin resolver todo", "Cuando alguien te pida orientación, preguntá qué opciones ya consideró. Escuchá antes de ofrecer una sugerencia. Si compartís una experiencia, aclarale que puede adaptarla a su situación. Dar autonomía también es una forma de acompañar.", "¿Qué pregunta ayudaría a otra persona a pensar?"],
    ["Elegir prioridades", "Hacé una lista breve de lo que ocupa tu atención. Preguntate qué tiene una fecha cercana y qué aporta más a tu objetivo. Elegí una prioridad realista y reservá tiempo para ella. Revisá las demás cuando termines.", "¿Qué tarea elegís priorizar?"],
    ["Aceptar la incertidumbre", "Cuando no tengas todas las respuestas, separá lo que sabés de lo que todavía necesitás averiguar. Buscá una fuente confiable para una pregunta concreta. Mientras tanto, avanzá solo en los pasos que podés evaluar. También es válido esperar.", "¿Qué dato necesitás confirmar?"],
    ["Celebrar al equipo", "Observá una contribución concreta de alguien de tu equipo. Decile qué hizo y cómo ayudó al grupo. Evitá comparar su avance con el de otras personas. Reconocer esfuerzos específicos puede fortalecer la colaboración.", "¿A quién podés reconocer hoy?"],
    ["Manejar la frustración", "Si algo no salió como esperabas, tomá una pausa breve. Describí qué ocurrió y qué parte podés cambiar. Elegí un ajuste pequeño para el próximo intento. Si necesitás descansar antes de decidir, también podés hacerlo.", "¿Qué ajuste está a tu alcance?"],
    ["Tu propia medida de progreso", "Mirar el recorrido de otras personas puede inspirarte y también distraerte. Volvé a tus objetivos y elegí una señal de avance que puedas observar. Revisala cada semana. Tu contexto y tus tiempos merecen tenerse en cuenta.", "¿Qué señal de progreso te sirve a vos?"],
    ["Seguimiento con respeto", "Antes de retomar una conversación, recordá qué acordaron. Preguntá si sigue siendo buen momento para hablar. Compartí información útil y aceptá si la persona prefiere dejarlo para después. El seguimiento también puede cuidar el vínculo.", "¿Qué conversación conviene retomar?"],
    ["Aprender a poner límites", "Identificá qué compromiso no podés asumir ahora. Respondé con claridad y, si corresponde, ofrecé una alternativa posible. No necesitás justificar cada detalle. Cuidar tus límites te ayuda a cumplir los acuerdos que sí elegís.", "¿Qué límite necesitás expresar?"],
    ["Prepararte para presentar", "Antes de una presentación, definí una idea central y practicá cómo contarla. Revisá los datos que vas a compartir. Si surge una pregunta que no sabés responder, anotala para verificarla. La preparación deja espacio para conversar con naturalidad.", "¿Qué dato querés revisar antes de presentar?"],
    ["Descansar a tiempo", "Observá cómo cambia tu atención a lo largo del día. Si estás agotada, considerá una pausa o una tarea más liviana. Descansar puede ayudarte a volver con claridad. Ajustá tu agenda cuando sea posible y buscá un ritmo sostenible.", "¿Dónde podrías incluir una pausa?"],
    ["Probar y ajustar", "Elegí una idea pequeña que quieras poner a prueba. Definí qué esperás observar y hacé el intento. Después anotá qué pasó, incluso si fue distinto de lo esperado. Usá esa información para decidir el siguiente cambio.", "¿Qué experimento sencillo podés hacer?"],
    ["Construir relaciones", "Una relación de confianza necesita tiempo y atención. Recordá algo que la otra persona te contó y preguntale cómo siguió, si viene al caso. Compartí también con honestidad. Los vínculos crecen con conversaciones respetuosas y coherentes.", "¿Qué vínculo querés cuidar esta semana?"],
    ["Revisar tu semana", "Reservá unos minutos para mirar lo que hiciste. Identificá una acción que funcionó y otra que querés ajustar. Elegí una prioridad para los próximos días. Dejá espacio para imprevistos y reconocé el trabajo que ya realizaste.", "¿Qué vas a mantener y qué vas a ajustar?"],
    ["Avanzar con propósito", "Recordá por qué empezaste este proyecto y qué cambió desde entonces. Elegí una decisión de hoy que esté alineada con ese motivo. Si tu objetivo cambió, actualizalo. El propósito también puede evolucionar con la experiencia.", "¿Qué decisión conecta hoy con tu propósito?"]
  ].map(([title, text, question]) => ({ title, text, question }));

  const summaries = ["Una reflexión sobre sostener pequeños hábitos en días difíciles.","Una reflexión sobre dar el primer paso con confianza.","Una reflexión sobre escuchar con atención y empatía.","Una reflexión sobre aprender de las respuestas negativas.","Una reflexión sobre conectar tus metas con tu propósito.","Una reflexión sobre valorar lo que ya avanzaste.","Una reflexión sobre el liderazgo en las acciones cotidianas.","Una reflexión sobre hablarte con respeto.","Una reflexión sobre dedicar atención a lo importante.","Una reflexión sobre comunicar ideas de forma sencilla.","Una reflexión sobre reconocer cuándo necesitás apoyo.","Una reflexión sobre respetar el tiempo de aprendizaje.","Una reflexión sobre conversar con libertad y respeto.","Una reflexión sobre agradecer los pequeños gestos.","Una reflexión sobre retomar después de una pausa.","Una reflexión sobre ganar confianza con la práctica.","Una reflexión sobre acompañar respetando la autonomía.","Una reflexión sobre elegir lo que merece tu tiempo.","Una reflexión sobre avanzar cuando faltan respuestas.","Una reflexión sobre reconocer los logros de los demás.","Una reflexión sobre responder a la frustración.","Una reflexión sobre encontrar tu propia forma de medir avances.","Una reflexión sobre retomar conversaciones con respeto.","Una reflexión sobre expresar límites con claridad.","Una reflexión sobre preparar una presentación.","Una reflexión sobre incorporar descanso a tu día.","Una reflexión sobre probar ideas y aprender de ellas.","Una reflexión sobre cuidar tus relaciones.","Una reflexión sobre revisar tu semana con intención.","Una reflexión sobre conectar tus decisiones con tu propósito."];
  const icon = playing => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="' +
    (playing ? "M7 5h4v14H7z M14 5h4v14h-4z" : "M8 4l13 8-13 8z") + '"/></svg>';
  const headphones = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 14v-3a9 9 0 0 1 18 0v3M3 14h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H4a1 1 0 0 1-1-1zM21 14h-2a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1a1 1 0 0 0 1-1z"/></svg>';
  const rates = [1, 1.25, 1.5];
  let rateIndex = 0;
  try { const saved = Number(localStorage.getItem("nu-mindset-rate")); if (rates.includes(saved)) rateIndex = rates.indexOf(saved); } catch {}
  const rate = () => rates[rateIndex];
  const rateLabel = () => String(rate()).replace(".", ",") + "×";
  const dailyIndex = () => {
    const now = new Date();
    const date = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    return ((Math.floor(date / 86400000) % reflections.length) + reflections.length) % reflections.length;
  };
  let playing = false, position = 0, run = 0, currentDay = dailyIndex(), error = "", ticker = null;
  let startedAt = 0, startPosition = 0;
  const speech = () => window.speechSynthesis && typeof window.SpeechSynthesisUtterance === "function";
  const content = () => reflections[currentDay].text;
  // Duration is estimated because device speech synthesis does not expose a media clock.
  const secondsPerChar = 0.065;
  const duration = () => Math.max(1, Math.ceil(content().length * secondsPerChar / rate()));
  const format = seconds => {
    const n = Math.max(0, Math.floor(seconds));
    return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
  };
  const barCount = 76;
  const waveform = () => Array.from({length: barCount}, (_, i) => {
    const x = i / (barCount - 1);
    const hill = (center, width, height) => height * Math.exp(-Math.pow((x - center) / width, 2));
    const amplitude = 0.08 + hill(0.13, 0.085, 0.42) + hill(0.34, 0.052, 0.16)
      + hill(0.54, 0.09, 0.51) + hill(0.88, 0.052, 0.91);
    const height = (4 + 48 * Math.min(1, amplitude)).toFixed(1);
    return '<i style="--bar-height:' + height + 'px;--bar-delay:' + (i * -0.045).toFixed(3) + 's"></i>';
  }).join("");
  function card() {
    const item = reflections[currentDay];
    return '<section id="nuMindsetHome" class="nmd-card' + (playing ? ' is-playing' : '') + '" aria-label="Mindset del día">' +
      '<div class="nmd-kicker"><span class="nmd-headphones">' + headphones + '</span>Mindset del día</div>' +
      '<div class="nmd-heading"><strong>' + item.title + '</strong></div>' +
      '<p class="nmd-description">' + summaries[currentDay] + '</p>' +
      '<div class="nmd-wave-panel"><div class="nmd-wave"><div class="nmd-bars" aria-hidden="true">' + waveform() + '</div>' +
      '<input type="range" data-nmd-seek min="0" max="' + content().length + '" value="' + position +
      '" aria-label="Posición del audio"></div></div>' +
      '<div class="nmd-timeline"><div class="nmd-track" data-nmd-track><span></span></div>' +
      '<div class="nmd-times"><span data-nmd-time>0:00</span><span>' + format(duration()) + '</span></div></div>' +
      '<div class="nmd-controls"><button type="button" class="nmd-speed" data-nmd-speed aria-label="Velocidad de reproducción ' + rateLabel() + '">' + rateLabel() + '</button>' +
      '<button type="button" class="nmd-play" data-nmd-play aria-label="' + (playing ? "Pausar audio" : "Escuchar audio") +
      '" aria-pressed="' + playing + '">' + icon(playing) + '</button></div>' +
      (error ? '<p class="nmd-error" role="status">' + error + '</p>' : '') + '</section>';
  }
  function paint() {
    const el = document.getElementById("nuMindsetHome");
    if (!el) return;
    const fraction = Math.max(0, Math.min(1, position / content().length));
    el.style.setProperty("--nmd-progress", (fraction * 100) + "%");
    const seek = el.querySelector("[data-nmd-seek]");
    if (seek && document.activeElement !== seek) seek.value = String(position);
    if (seek) seek.setAttribute("aria-valuetext", format(fraction * duration()) + " de " + format(duration()));
    el.querySelectorAll(".nmd-bars i").forEach((bar, i) => bar.classList.toggle("is-passed", i / barCount < fraction));
    const time = el.querySelector("[data-nmd-time]");
    if (time) time.textContent = format(fraction * duration());
  }
  function refresh(focus = false) {
    const el = document.getElementById("nuMindsetHome");
    if (!el) return;
    el.outerHTML = card();
    paint();
    if (focus) document.querySelector("#nuMindsetHome [data-nmd-play]")?.focus({preventScroll:true});
  }
  function stop() {
    run++;
    clearInterval(ticker); ticker = null;
    if (playing && speech()) window.speechSynthesis.cancel();
    playing = false;
  }
  function start(focus = true) {
    if (!speech()) {
      error = "Este dispositivo no ofrece reproducción por voz.";
      refresh(focus); return;
    }
    if (position >= content().length) position = 0;
    playing = true;
    const token = ++run;
    const offset = position;
    const utterance = new window.SpeechSynthesisUtterance(content().slice(offset));
    const voices = window.speechSynthesis.getVoices().filter(v => /^es(?:-|_|$)/i.test(v.lang));
    const voice = voices.find(v => /^es[-_]AR$/i.test(v.lang)) || voices.find(v => /^es[-_]419$/i.test(v.lang)) || voices[0];
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang || "es-AR";
    utterance.rate = 0.92 * rate();
    startedAt = Date.now(); startPosition = offset;
    utterance.onboundary = e => {
      if (token !== run || !Number.isFinite(e.charIndex)) return;
      position = Math.min(content().length, offset + e.charIndex);
      startPosition = position; startedAt = Date.now(); paint();
    };
    utterance.onend = () => {
      if (token !== run) return;
      stop(); position = content().length; refresh();
    };
    utterance.onerror = () => {
      if (token !== run) return;
      stop(); error = "No se pudo reproducir el audio en este dispositivo."; refresh();
    };
    refresh(focus);
    ticker = setInterval(() => {
      if (!document.querySelector("#nuMindsetHome")) { stop(); return; }
      position = Math.min(content().length - 1, startPosition + Math.floor((Date.now() - startedAt) / (secondsPerChar * 1000 / rate())));
      paint();
    }, 200);
    try { window.speechSynthesis.speak(utterance); }
    catch { stop(); error = "No se pudo reproducir el audio en este dispositivo."; refresh(); }
  }
  document.addEventListener("click", e => {
    if (!e.target.closest?.("#nuMindsetHome [data-nmd-play]")) return;
    error = "";
    if (playing) { stop(); refresh(true); } else start();
  });
  document.addEventListener("click", e => {
    const speed = e.target.closest?.("#nuMindsetHome [data-nmd-speed]");
    if (speed) {
      const wasPlaying = playing;
      if (wasPlaying) stop();
      rateIndex = (rateIndex + 1) % rates.length;
      try { localStorage.setItem("nu-mindset-rate", String(rate())); } catch {}
      if (wasPlaying) start(false); else refresh();
      document.querySelector("#nuMindsetHome [data-nmd-speed]")?.focus({preventScroll:true});
      return;
    }
    const track = e.target.closest?.("#nuMindsetHome [data-nmd-track]");
    if (track) {
      const rect = track.getBoundingClientRect();
      if (!rect.width) return;
      const wasPlaying = playing;
      if (wasPlaying) stop();
      position = Math.round(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * content().length);
      if (wasPlaying) start(false); else paint();
    }
  });
  let resumeAfterSeek = false;
  document.addEventListener("input", e => {
    if (!e.target.matches?.("#nuMindsetHome [data-nmd-seek]")) return;
    const next = Number(e.target.value);
    if (playing) { resumeAfterSeek = true; stop(); }
    position = Math.max(0, Math.min(content().length, next));
    paint();
  });
  document.addEventListener("change", e => {
    if (!e.target.matches?.("#nuMindsetHome [data-nmd-seek]")) return;
    if (resumeAfterSeek) { resumeAfterSeek = false; start(); }
  });
  let pageOpen = false;
  function renderPage() {
    const host = document.getElementById("nmdPlayerHost");
    if (!host) return;
    if (!host.querySelector("#nuMindsetHome")) host.innerHTML = card();
    const reflection = document.getElementById("nmdReflectionText");
    if (reflection) reflection.textContent = content();
    paint();
  }
  document.addEventListener("click", e => {
    if (e.target.closest?.("[data-nmd-open]")) {
      if (typeof activateMainView === "function") activateMainView("mindset", { vibrate: true });
    } else if (e.target.closest?.("[data-nmd-back]")) {
      if (typeof activateMainView === "function") activateMainView("hoy", { vibrate: true });
    }
  });
  window.addEventListener("nu-main-view-change", e => {
    if (e.detail?.view === "mindset") {
      const entering = !pageOpen;
      pageOpen = true;
      updateDay();
      renderPage();
      if (entering) {
        window.scrollTo({ top: 0, behavior: "auto" });
        document.getElementById("nmdPageTitle")?.focus({ preventScroll: true });
      }
    } else if (pageOpen) {
      pageOpen = false;
      stop(); position = 0; error = ""; resumeAfterSeek = false;
      document.getElementById("nmdPlayerHost")?.replaceChildren();
      if (e.detail?.view === "hoy") {
        requestAnimationFrame(() => document.querySelector("[data-nmd-open]")?.focus({ preventScroll: true }));
      }
    }
  });
  window.addEventListener("pagehide", () => { stop(); position = 0; });
  function updateDay() {
    const next = dailyIndex();
    if (next !== currentDay) {
      stop(); position = 0; error = ""; currentDay = next; refresh();
      if (pageOpen) renderPage();
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") updateDay();
  });
  window.NuMindsetDaily = {card};
  const placeholder = document.getElementById("nuMindsetHome");
  if (placeholder) { placeholder.outerHTML = card(); paint(); }
  setInterval(updateDay, 60000);
})();
