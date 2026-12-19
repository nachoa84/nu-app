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

  const glyphs = {
    play: "M8 5l12 7-12 7z",
    pause: "M8 5v14 M16 5v14",
    headphones: "M3 14v-3a9 9 0 0 1 18 0v3 M3 14h3v6H4a1 1 0 0 1-1-1z M21 14h-3v6h2a1 1 0 0 0 1-1z",
    chevron: "m9 5 7 7-7 7"
  };
  const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + glyphs[name] + '"/></svg>';
  const dailyIndex = () => {
    const now = new Date();
    const date = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    return ((Math.floor(date / 86400000) % reflections.length) + reflections.length) % reflections.length;
  };
  let expanded = false, selected = null, playing = null, sentence = 0, run = 0, error = "";
  const speech = () => window.speechSynthesis && typeof window.SpeechSynthesisUtterance === "function";
  const sentences = i => reflections[i].text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [reflections[i].text];

  function card() {
    const today = dailyIndex(), item = reflections[today], current = selected ?? today;
    const detail = reflections[current];
    const playButton = (i, label) => '<button type="button" class="nmd-play" data-nmd-play="' + i + '" aria-label="' +
      (playing === i ? "Pausar " : "Escuchar ") + label + '">' + icon(playing === i ? "pause" : "play") + '</button>';
    return '<section id="nuMindsetHome" class="nmd-card" aria-label="Mindset del día">' +
      '<div class="nmd-top"><div class="nmd-copy"><span class="nmd-kicker">Mindset del día</span><strong>' + item.title +
      '</strong><small>Audio breve · Voz del dispositivo</small></div>' + playButton(today, item.title) + '</div>' +
      '<button type="button" class="nmd-expand" data-nmd-expand aria-expanded="' + expanded + '">' +
      (expanded ? "Cerrar detalle" : "Reflexión y biblioteca") + icon("chevron") + '</button>' +
      (expanded ? '<div class="nmd-detail"><strong>' + detail.title + '</strong><p>' + detail.text + '</p>' +
        '<div class="nmd-question"><b>Para reflexionar</b><p>' + detail.question + '</p></div>' +
        '<div class="nmd-list-title">' + playButton(current, detail.title) + '<span>Escuchar este audio</span></div>' +
        '<details class="nmd-library"><summary>Biblioteca de audios</summary><div>' +
        reflections.map((r, i) => '<button type="button" data-nmd-select="' + i + '" aria-pressed="' + (i === current) + '">' + r.title + '</button>').join("") +
        '</div></details></div>' : '') +
      (error ? '<p class="nmd-error" role="status">' + error + '</p>' : '') + '</section>';
  }
  function refresh(focusSelector) {
    const el = document.getElementById("nuMindsetHome");
    const libraryOpen = !!el?.querySelector(".nmd-library")?.open;
    if (!el) return;
    el.outerHTML = card();
    const library = document.querySelector("#nuMindsetHome .nmd-library");
    if (libraryOpen && library) library.open = true;
    if (focusSelector) document.querySelector("#nuMindsetHome " + focusSelector)?.focus({preventScroll:true});
  }
  function stop() {
    run++;
    if (playing !== null && speech()) window.speechSynthesis.cancel();
    playing = null;
  }
  function speakNext(i, token) {
    if (token !== run || playing !== i) return;
    const parts = sentences(i);
    if (sentence >= parts.length) {
      playing = null; sentence = 0; refresh(); return;
    }
    const utterance = new window.SpeechSynthesisUtterance(parts[sentence].trim());
    const voices = window.speechSynthesis.getVoices();
    const spanish = voices.filter(v => /^es(?:-|_|$)/i.test(v.lang));
    const voice = spanish.find(v => /^es[-_]AR$/i.test(v.lang)) || spanish.find(v => /^es[-_]419$/i.test(v.lang)) || spanish[0];
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang || "es-AR";
    utterance.rate = 0.92;
    utterance.onend = () => {
      if (token !== run) return;
      sentence++;
      speakNext(i, token);
    };
    utterance.onerror = () => {
      if (token !== run) return;
      playing = null;
      error = "No se pudo reproducir la voz en este dispositivo. Podés leer el texto en el detalle.";
      expanded = true; selected = i; refresh();
    };
    window.speechSynthesis.speak(utterance);
  }
  function toggle(i) {
    error = "";
    if (playing === i) {
      stop(); refresh('[data-nmd-play="' + i + '"]'); return;
    }
    const resume = playing === null && selected === i;
    const previousSentence = resume ? sentence : 0;
    stop();
    if (!speech()) {
      expanded = true; selected = i;
      error = "Este dispositivo no ofrece lectura por voz. Podés leer el texto en el detalle.";
      refresh(); return;
    }
    selected = i; sentence = previousSentence; playing = i;
    refresh('[data-nmd-play="' + i + '"]');
    speakNext(i, run);
  }
  document.addEventListener("click", e => {
    const b = e.target.closest?.("#nuMindsetHome button");
    if (!b) return;
    if (b.hasAttribute("data-nmd-play")) {
      const i = Number(b.dataset.nmdPlay);
      if (reflections[i]) toggle(i);
    } else if (b.hasAttribute("data-nmd-expand")) {
      expanded = !expanded; refresh("[data-nmd-expand]");
    } else if (b.hasAttribute("data-nmd-select")) {
      const i = Number(b.dataset.nmdSelect);
      if (!reflections[i]) return;
      if (playing !== null && playing !== i) { stop(); sentence = 0; }
      selected = i; refresh('[data-nmd-select="' + i + '"]');
    }
  });
  window.addEventListener("nu-main-view-change", e => {
    if (e.detail?.view !== "hoy" && playing !== null) { stop(); sentence = 0; refresh(); }
  });
  window.addEventListener("pagehide", () => { stop(); sentence = 0; });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") refresh();
  });
  window.NuMindsetDaily = {card};
  const placeholder = document.getElementById("nuMindsetHome");
  if (placeholder) placeholder.outerHTML = card();
  // Refresh the featured reflection when the local calendar day changes.
  let lastDay = dailyIndex();
  setInterval(() => {
    const next = dailyIndex();
    if (next !== lastDay) { lastDay = next; refresh(); }
  }, 60000);
})();
