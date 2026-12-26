(() => {
  const PROFILE_KEY = "routineUserProfile";

  const COUNTRIES = [
    "Argentina",
    "México",
    "España",
    "Italia",
    "Portugal",
    "Brasil",
    "Francia",
    "Alemania",
    "Reino Unido",
    "Chile",
    "Colombia",
    "Perú",
    "Estados Unidos",
    "Canadá",
    "Uruguay",
    "Paraguay",
    "Bolivia",
    "Ecuador",
    "Costa Rica",
    "Panamá",
    "República Dominicana",
    "Otro"
  ];

  const OBJECTIVES = [
    {
      id: "ventas",
      title: "Generar más ventas",
      text: "Quiero mover más producto y mejorar mis resultados."
    },
    {
      id: "clientes",
      title: "Conseguir nuevos clientes",
      text: "Quiero ampliar mi cartera y crear nuevas conversaciones."
    },
    {
      id: "constancia",
      title: "Ser más constante en redes",
      text: "Quiero publicar con más orden y sostener el ritmo."
    },
    {
      id: "crecimiento",
      title: "Hacer crecer mi negocio",
      text: "Quiero construir una rutina que me ayude a avanzar."
    }
  ];

  const params = new URLSearchParams(window.location.search);
  const previewMode = params.get("preview") === "1";
  function getProfile() {
    try {
      return JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
    } catch (error) {
      return null;
    }
  }

  function saveProfile(profile) {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  }

  function detectedTimezone() {
    try {
      return (
        Intl.DateTimeFormat().resolvedOptions().timeZone ||
        "Zona horaria local"
      );
    } catch (error) {
      return "Zona horaria local";
    }
  }

  // Muestra una ubicación legible ("Córdoba (GMT-3)") en vez del
  // identificador IANA interno ("America/Argentina/Cordoba").
  // No modifica cómo se guarda la zona horaria: solo su presentación.
  function friendlyTimezoneLabel(timezone) {
    if (!timezone) return "Zona horaria local";

    const place = String(timezone)
      .split("/")
      .pop()
      .replace(/_/g, " ");

    try {
      const offset = new Intl.DateTimeFormat("es-AR", {
        timeZone: timezone,
        timeZoneName: "shortOffset"
      })
        .formatToParts(new Date())
        .find(part => part.type === "timeZoneName")?.value;

      return offset ? `${place} (${offset})` : place;
    } catch (error) {
      return place;
    }
  }

  function resetRoutineForNewUser() {
    localStorage.setItem(
      "routineState",
      JSON.stringify({
        currentDay: 1,
        openedDays: {},
        nextUnlockAt: null
      })
    );

    localStorage.setItem("selectedDay", "1");

    for (let day = 1; day <= 30; day++) {
      localStorage.removeItem(`day${day}Complete`);
    }
  }

  // Mount the entry flow independently of the underlying application.
  let priorInert = null;
  function lockApp() {
    const app = document.getElementById("app");
    if (app && priorInert === null) {
      priorInert = app.hasAttribute("inert");
      app.setAttribute("inert", "");
    }
    document.body.classList.add("onboarding-open");
  }
  function unlockApp() {
    const app = document.getElementById("app");
    if (app && priorInert === false) app.removeAttribute("inert");
    priorInert = null;
    document.body.classList.remove("onboarding-open");
    document.documentElement.classList.remove("nu-onboarding-pending", "nu-onboarding-demo");
  }
  function removeOverlay() {
    document.getElementById("onboardingOverlay")?.remove();
    if (!document.getElementById("installationGate")) unlockApp();
  }
  function closeDemo() {
    document.getElementById("nuSplashVideo")?.pause?.();
    document.getElementById("appSplash")?.remove();
    const query = new URLSearchParams(window.location.search);
    query.delete("onboarding");
    query.delete("newuser");
    const rest = query.toString();
    history.replaceState({}, "", window.location.pathname + (rest ? "?" + rest : "") + (window.location.hash || ""));
    removeOverlay();
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function icon(name) {
    const icons = {
      back: `
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m15 18-6-6 6-6"></path>
        </svg>
      `,
      chevron: `
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m9 18 6-6-6-6"></path>
        </svg>
      `,
      check: `
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m5 12 4 4L19 6"></path>
        </svg>
      `,
      clock: `
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8"></circle>
          <path d="M12 7v5l3 2"></path>
        </svg>
      `,
      globe: `
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8"></circle>
          <path d="M4 12h16M12 4c2 2.2 3 4.9 3 8s-1 5.8-3 8c-2-2.2-3-4.9-3-8s1-5.8 3-8Z"></path>
        </svg>
      `,
      user: `
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="8" r="3"></circle>
          <path d="M5.5 19c.8-3.3 3-5 6.5-5s5.7 1.7 6.5 5"></path>
        </svg>
      `
    };

    return icons[name] || "";
  }

  function getObjectiveLabel(id) {
    return OBJECTIVES.find(item => item.id === id)?.title || "";
  }

  function parseTime(value) {
    const match = /^(\d{1,2}):(\d{2})$/.exec(String(value || ""));
    if (!match) return { hour: 9, minute: 0 };

    const hour = Math.max(0, Math.min(23, Number(match[1])));
    const minuteRaw = Number(match[2]);
    const minuteChoices = [0, 15, 30, 45];
    const minute = minuteChoices.reduce((best, current) =>
      Math.abs(current - minuteRaw) < Math.abs(best - minuteRaw)
        ? current
        : best
    , 0);

    return { hour, minute };
  }

  function formatTime(hour, minute) {
    return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  }

  function validBirthDate(day, month, year) {
    const d = Number(day);
    const m = Number(month);
    const y = Number(year);

    if (!Number.isInteger(d) || !Number.isInteger(m) || !Number.isInteger(y)) {
      return false;
    }

    if (y < 1900 || y > new Date().getFullYear()) return false;
    if (m < 1 || m > 12 || d < 1 || d > 31) return false;

    const date = new Date(y, m - 1, d);

    return (
      date.getFullYear() === y &&
      date.getMonth() === m - 1 &&
      date.getDate() === d &&
      date <= new Date()
    );
  }

  function isStandaloneApp() {
    return Boolean(
      window.matchMedia?.("(display-mode: standalone)")?.matches ||
      window.navigator.standalone === true
    );
  }

  function isMobileDevice() {
    return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  function isAppleMobile() {
    return /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  function showInstallationGate() {
    if (!isMobileDevice() || isStandaloneApp()) return false;

    const overlay = document.createElement("div");
    overlay.id = "installationGate";
    overlay.className = "install-gate-overlay";

    const apple = isAppleMobile();

    overlay.innerHTML = `
      <div class="install-gate-panel">
        <img
          src="./icons/nuapp-logo.svg"
          alt="Nu App"
          class="install-gate-logo"
        >

        <span class="onboarding-eyebrow">
          ${apple ? "EN TU IPHONE" : "EN TU TELÉFONO"}
        </span>

        <h1>Llevá tu comunidad siempre con vos</h1>

        <p class="install-gate-lead">
          Instalá la app para acceder a tu comunidad, tus rutinas y tus herramientas
          desde un solo lugar, y recibir tus avisos directamente en el teléfono.
        </p>

        ${
          apple
            ? `
              <p class="install-gate-hint ios-install-intro">
                Seguí estos pasos en Safari:
              </p>

              <div id="iosInstallGuide" class="ios-install-guide">
                <div class="ios-install-step">
                  <span>1</span>
                  <div class="ios-install-step-body">
                    <div class="ios-install-step-head">
                      <span class="ios-install-inline-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none">
                          <path d="M12 16V4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                          <path d="M8.5 7.5L12 4l3.5 3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                          <path d="M5 11v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                        </svg>
                      </span>
                      <strong>Tocá Compartir</strong>
                    </div>
                    <p>Buscá el botón de Safari con el <strong>cuadrado y la flecha hacia arriba</strong>.</p>
                  </div>
                </div>

                <div class="ios-install-step">
                  <span>2</span>
                  <div class="ios-install-step-body">
                    <div class="ios-install-step-head">
                      <span class="ios-install-inline-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none">
                          <rect x="4" y="4" width="16" height="16" rx="4" stroke="currentColor" stroke-width="2"/>
                          <path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                        </svg>
                      </span>
                      <strong>Elegí “Agregar a pantalla de inicio”</strong>
                    </div>
                    <p>Dentro del menú, buscá la opción para agregar la app a tu pantalla de inicio.</p>
                  </div>
                </div>

                <div class="ios-install-step">
                  <span>3</span>
                  <div class="ios-install-step-body">
                    <div class="ios-install-step-head">
                      <span class="ios-install-inline-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none">
                          <rect x="5" y="5" width="14" height="14" rx="4" stroke="currentColor" stroke-width="2"/>
                          <path d="M9 12h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                        </svg>
                      </span>
                      <strong>Abrila desde el nuevo ícono</strong>
                    </div>
                    <p>Confirmá <strong>Agregar</strong> y después abrí la app desde el nuevo ícono en tu iPhone.</p>
                  </div>
                </div>
              </div>
            `
            : `
              <button id="androidInstallBtn" class="onboarding-primary" type="button">
                Instalar Nu App
              </button>

              <p id="androidInstallMessage" class="install-gate-hint">
                Instalación rápida y gratuita.
              </p>
            `
        }
      </div>
    `;

    lockApp();
    document.body.appendChild(overlay);

    if (!apple) {
      const installButton = document.getElementById("androidInstallBtn");
      const message = document.getElementById("androidInstallMessage");

      const updateInstallState = () => {
        if (!installButton) return;

        if (window.__nuDeferredInstallPrompt) {
          installButton.disabled = false;
          installButton.textContent = "Instalar app";
        }
      };

      updateInstallState();
      window.addEventListener("nu-install-ready", updateInstallState, { once: true });

      installButton?.addEventListener("click", async () => {
        const prompt = window.__nuDeferredInstallPrompt;

        if (!prompt) {
          if (message) {
            message.textContent =
              "Si no aparece el instalador, abrí el menú del navegador y elegí “Instalar app” o “Agregar a pantalla principal”.";
          }
          return;
        }

        installButton.disabled = true;
        installButton.textContent = "Instalando…";

        try {
          await prompt.prompt();
          const choice = await prompt.userChoice;

          window.__nuDeferredInstallPrompt = null;

          if (choice.outcome === "accepted") {
            installButton.textContent = "Instalada ✓";
            if (message) {
              message.textContent =
                "Listo. Ahora abrila desde el nuevo ícono de tu teléfono.";
            }
          } else {
            installButton.disabled = false;
            installButton.textContent = "Instalar app";
          }
        } catch (error) {
          console.warn("No se pudo abrir el instalador.", error);
          installButton.disabled = false;
          installButton.textContent = "Instalar app";
        }
      });
    }

    return true;
  }

  // V2: a self-contained welcome, personal details, then an optional photo.
  // The JPEG remains local; the backend receives only the existing profile fields.
  function photoUrl(value) {
    return typeof value==="string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(value) && value.length<250000 ? value : "";
  }
  // Crop locally so the preview and the saved profile show the same frame.
  function adjustProfilePhoto(image, parent) {
    return new Promise(resolve => {
      const editor=document.createElement("div");
      editor.className="nu-photo-editor";
      editor.setAttribute("role","dialog");
      editor.setAttribute("aria-modal","true");
      editor.setAttribute("aria-label","Ajustar foto de perfil");
      editor.innerHTML='<div class="nu-photo-editor-panel"><header><button class="nu-photo-back" type="button" aria-label="Volver">&#8592;</button><h2>Ajustar foto</h2><span></span></header><div class="nu-photo-stage" tabindex="0" aria-label="Mové la foto con el dedo o las flechas del teclado"><img alt="" draggable="false"><div class="nu-photo-mask"></div></div><p>Mové la foto para encuadrarla</p><div class="nu-photo-zoom"><button type="button" data-zoom="-1" aria-label="Alejar">−</button><input type="range" min="1" max="3" step="0.01" value="1" aria-label="Acercar o alejar la foto"><button type="button" data-zoom="1" aria-label="Acercar">+</button></div><button class="nu-photo-save" type="button">Guardar foto</button><button class="nu-photo-cancel" type="button">Cancelar</button></div>';
      parent.appendChild(editor);
      const stage=editor.querySelector(".nu-photo-stage"),preview=stage.querySelector("img"),slider=editor.querySelector("input"),save=editor.querySelector(".nu-photo-save");
      preview.src=image.src;
      let x=0,y=0,zoom=1,active=null,done=false;
      const dimensions=()=>{
        const size=stage.clientWidth, circle=size*.76;
        const scale=circle/Math.min(image.naturalWidth,image.naturalHeight)*zoom;
        return {size,circle,scale,w:image.naturalWidth*scale,h:image.naturalHeight*scale};
      };
      function paint(){
        const d=dimensions();
        x=Math.max(-(d.w-d.circle)/2,Math.min((d.w-d.circle)/2,x));
        y=Math.max(-(d.h-d.circle)/2,Math.min((d.h-d.circle)/2,y));
        preview.style.width=d.w+"px";preview.style.height=d.h+"px";
        preview.style.left=(d.size/2+x-d.w/2)+"px";preview.style.top=(d.size/2+y-d.h/2)+"px";
        slider.value=String(zoom);
      }
      function close(value){if(done)return;done=true;window.removeEventListener("resize",paint);editor.remove();resolve(value)}
      // A drag from the left edge belongs to the cropper, not app navigation.
      stage.addEventListener("touchstart",e=>e.stopPropagation(),{passive:true});
      stage.addEventListener("pointerdown",e=>{if(active!==null)return;active=e.pointerId;stage.setPointerCapture(e.pointerId);stage.dataset.dragging="true";stage.dataset.x=e.clientX;stage.dataset.y=e.clientY});
      stage.addEventListener("pointermove",e=>{if(active!==e.pointerId)return;x+=e.clientX-Number(stage.dataset.x);y+=e.clientY-Number(stage.dataset.y);stage.dataset.x=e.clientX;stage.dataset.y=e.clientY;paint()});
      function stop(e){if(active!==e.pointerId)return;active=null;delete stage.dataset.dragging}
      stage.addEventListener("pointerup",stop);stage.addEventListener("pointercancel",stop);stage.addEventListener("lostpointercapture",stop);
      stage.addEventListener("keydown",e=>{const move={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]}[e.key];if(!move)return;e.preventDefault();x+=move[0];y+=move[1];paint()});
      slider.addEventListener("input",()=>{zoom=Number(slider.value);paint()});
      editor.querySelectorAll("[data-zoom]").forEach(button=>button.addEventListener("click",()=>{zoom=Math.max(1,Math.min(3,zoom+Number(button.dataset.zoom)*.1));paint()}));
      editor.querySelector(".nu-photo-back").onclick=()=>close(null);
      editor.querySelector(".nu-photo-cancel").onclick=()=>close(null);
      editor.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();close(null)}});
      save.onclick=()=>{
        try{
          const d=dimensions(),side=d.circle/d.scale;
          const sx=(image.naturalWidth-side)/2-x/d.scale,sy=(image.naturalHeight-side)/2-y/d.scale;
          const canvas=document.createElement("canvas");canvas.width=320;canvas.height=320;
          const ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,320,320);
          ctx.drawImage(image,sx,sy,side,side,0,0,320,320);
          const result=canvas.toDataURL("image/jpeg",.78);
          if(!photoUrl(result))throw Error("Invalid photo");
          close(result);
        }catch{save.textContent="No se pudo guardar. Intentá de nuevo"}
      };
      window.addEventListener("resize",paint);paint();
    });
  }
  function clearEntryQuery() {
    const q=new URLSearchParams(window.location.search);
    q.delete("onboarding");q.delete("newuser");
    const rest=q.toString();
    history.replaceState({},"",window.location.pathname+(rest?"?"+rest:"")+(window.location.hash||""));
  }
  function openOnboarding({mode="create"}={}) {
    removeOverlay();
    const isDemo=mode==="demo",existing=isDemo?null:getProfile(),isEdit=mode==="edit"&&!!existing;
    const state={step:isEdit?2:1,name:existing?.name||"",lastName:existing?.lastName||"",country:existing?.country||"",photo:photoUrl(existing?.profilePhoto),busy:false};
    const overlay=document.createElement("div");
    overlay.id="onboardingOverlay";overlay.className="onboarding-overlay nu-entry-v2 nu-entry-v3";
    const font=params.get("entryFont");
    overlay.dataset.entryFont=isDemo&&["manrope","jakarta","dm"].includes(font)?font:"dm";
    overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");overlay.setAttribute("aria-label","Bienvenida a Nu App");
    if(isDemo)document.documentElement.classList.add("nu-onboarding-demo");
    lockApp();document.body.appendChild(overlay);
    const $=id=>document.getElementById(id);
    const arrow='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
    const camera='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h5l2-3h4l2 3h5v13H3z"/><circle cx="12" cy="13" r="4"/></svg>';
    const initials=()=>[state.name,state.lastName].map(v=>v.trim().charAt(0)).join("").toUpperCase()||"NU";
    const progress=()=>'<div class="nu-entry-dots" aria-label="Paso '+state.step+' de 3">'+[1,2,3].map(n=>'<i class="'+(n===state.step?'active':'')+'"></i>').join("")+'</div>';
    const check='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 12 5 5L20 6"/></svg>';
    const button=(id,label)=>'<button class="nu-entry-primary" id="'+id+'" type="button" aria-label="'+label+'" title="'+label+'">'+(id==="nuEntryFinish"?check:arrow)+'</button>';
    let changing=false;
    const reducedMotion=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches===true;
    function play(element,frames,options){
      if(!element||reducedMotion()||typeof element.animate!=="function")return Promise.resolve();
      try{return element.animate(frames,options).finished.catch(()=>{})}catch{return Promise.resolve()}
    }
    async function go(next){
      if(changing||state.busy||next===state.step||next<1||next>3)return;
      changing=true;
      const direction=next>state.step?1:-1;
      const section=overlay.querySelector(".nu-entry-step");
      const body=overlay.querySelector(".nu-entry-body");
      overlay.dataset.transitioning="true";
      body?.setAttribute("inert","");
      await play(section,[
        {opacity:1,transform:"translate3d(0,0,0) scale(1)",filter:"blur(0px)"},
        {opacity:0,transform:"translate3d("+(-direction*32)+"px,0,0) scale(.975)",filter:"blur(5px)"}
      ],{duration:230,easing:"cubic-bezier(.4,0,1,1)",fill:"forwards"});
      if(!overlay.isConnected){changing=false;return}
      overlay.dataset.direction=direction>0?"forward":"back";
      state.step=next;
      render(true);
      const incoming=overlay.querySelector(".nu-entry-step");
      await play(incoming,[
        {opacity:0,transform:"translate3d("+(direction*36)+"px,0,0) scale(.975)",filter:"blur(5px)"},
        {opacity:1,transform:"translate3d(0,0,0) scale(1)",filter:"blur(0px)"}
      ],{duration:470,easing:"cubic-bezier(.16,1,.3,1)",fill:"none"});
      if(!overlay.isConnected)return;
      changing=false;delete overlay.dataset.transitioning;$("nuEntryBody")?.removeAttribute("inert");
    }
    const photoMarkup=()=>state.photo?'<img src="'+escapeHtml(state.photo)+'" alt="Tu foto de perfil">':'<span>'+escapeHtml(initials())+'</span>';
    function render(transition=false) {
      const welcome='<section class="nu-entry-step nu-entry-welcome"><div class="nu-entry-welcome-copy"><h1>Todo empieza<br>con vos.</h1><p>Tu negocio, tus metas<br>y tu próximo nivel.</p></div></section>';
      const details='<section class="nu-entry-step nu-entry-details-step"><div class="nu-entry-details-copy"><h1>Conozcámonos.</h1><p>Empecemos por vos.</p></div><form id="nuEntryDetails" class="nu-entry-fields"><label class="nu-entry-field" for="nuEntryName"><span>Nombre</span><input id="nuEntryName" type="text" autocomplete="given-name" maxlength="80" required placeholder="Tu nombre" value="'+escapeHtml(state.name)+'"></label><label class="nu-entry-field" for="nuEntryLastName"><span>Apellido</span><input id="nuEntryLastName" type="text" autocomplete="family-name" maxlength="100" required placeholder="Tu apellido" value="'+escapeHtml(state.lastName)+'"></label><label class="nu-entry-field nu-entry-country-field" for="nuEntryCountry"><span>País</span><select id="nuEntryCountry" autocomplete="country-name" required><option value="">Seleccioná tu país</option>'+Array.from(new Set([...COUNTRIES,...(state.country?[state.country]:[])])).map(c=>'<option value="'+escapeHtml(c)+'"'+(c===state.country?' selected':'')+'>'+escapeHtml(c)+'</option>').join("")+'</select><svg class="nu-entry-country-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></label><p id="nuEntryError" class="nu-entry-error" role="status"></p></form></section>';
      const picture='<section class="nu-entry-step nu-entry-photo-step"><h1>Tu propio<br>espacio.</h1><div class="nu-entry-photo-group"><button id="nuEntryPhotoPick" type="button" class="nu-entry-photo-control" aria-label="'+(state.photo?'Cambiar foto de perfil':'Agregar foto de perfil')+'"><span class="nu-entry-avatar'+(state.photo?' has-photo':'')+'">'+photoMarkup()+'<span class="nu-entry-photo-plus" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span></span><span class="nu-entry-photo-caption">'+(state.photo?'Cambiar foto':'Agregar foto')+'</span></button><input id="nuEntryFile" type="file" accept="image/*" hidden>'+(state.photo?'<button id="nuEntryRemovePhoto" type="button" class="nu-entry-text-button muted">Quitar foto</button>':"")+'<p class="nu-entry-privacy">Opcional · Solo en este dispositivo.</p><p id="nuEntryError" class="nu-entry-error" role="status"></p></div></section>';
      // Keep the panel and gradient mounted across steps, so the background
      // never resets during the transition. Navigation is outside the scroll area.
      const header=(state.step>(isEdit?2:1)?'<button id="nuEntryBack" class="nu-entry-round" aria-label="Volver" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button>':'<span class="nu-entry-round-placeholder"></span>')+'<span class="nu-entry-brand">Nu<span>App</span></span>'+(isEdit?'<button id="nuEntryExit" class="nu-entry-round" type="button" aria-label="Salir sin guardar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>':'<span class="nu-entry-round-placeholder"></span>');
      const action=state.step===1?button("nuEntryNext","Empezar"):state.step===2?'<button class="nu-entry-primary" type="submit" form="nuEntryDetails" aria-label="Continuar" title="Continuar">'+arrow+'</button>':button("nuEntryFinish",isEdit?"Guardar cambios":"Ingresar a Nu App");
      if(!overlay.querySelector(".nu-entry-panel")){
        overlay.innerHTML='<div class="nu-entry-panel"><header class="nu-entry-top" id="nuEntryHeader"></header><main class="nu-entry-body" id="nuEntryBody"></main><footer class="nu-entry-footer" id="nuEntryFooter"></footer></div>';
      }
      $("nuEntryHeader").innerHTML=header;
      $("nuEntryBody").innerHTML=state.step===1?welcome:state.step===2?details:picture;
      $("nuEntryFooter").innerHTML=action+progress();
      overlay.dataset.step=String(state.step);
      if(transition)$("nuEntryBody").setAttribute("inert","");
      else $("nuEntryBody").removeAttribute("inert");
      if(!transition&&state.step===1&&!overlay.dataset.introPlayed){
        overlay.dataset.introPlayed="1";
        overlay.dataset.intro="true";
        const title=overlay.querySelector(".nu-entry-welcome-copy h1");
        const subtitle=overlay.querySelector(".nu-entry-welcome-copy p");
        play(title,[{opacity:0,transform:"translateY(18px) scale(.98)",filter:"blur(6px)"},{opacity:1,transform:"translateY(0) scale(1)",filter:"blur(0px)"}],{duration:800,easing:"cubic-bezier(.16,1,.3,1)",fill:"backwards"});
        play(subtitle,[{opacity:0,transform:"translateY(12px)"},{opacity:1,transform:"translateY(0)"}],{duration:700,delay:250,easing:"cubic-bezier(.16,1,.3,1)",fill:"backwards"});
      }
      const next=$("nuEntryNext");if(next)next.onclick=()=>go(2);
      const back=$("nuEntryBack");if(back)back.onclick=()=>{if(state.step===2){state.name=$("nuEntryName")?.value||state.name;state.lastName=$("nuEntryLastName")?.value||state.lastName;state.country=$("nuEntryCountry")?.value||state.country}go(state.step-1)};
      const exit=$("nuEntryExit");if(exit)exit.onclick=()=>{if(isDemo)closeDemo();else{clearEntryQuery();removeOverlay()}};
      const form=$("nuEntryDetails");
      if(form){
        const fields=Array.from(form.querySelectorAll?.("input,select")||[]);
        fields.forEach(field=>{
          const sync=()=>field.parentElement?.classList.toggle("is-filled",!!field.value.trim());
          sync();field.addEventListener("input",sync);field.addEventListener("change",sync);
        });
      }
      if(form)form.onsubmit=e=>{
        e.preventDefault();state.name=$("nuEntryName").value.trim();state.lastName=$("nuEntryLastName").value.trim();state.country=$("nuEntryCountry").value;
        if(!state.name||!state.lastName||!state.country){$("nuEntryError").textContent="Completá tu nombre, apellido y país.";return}
        go(3);
      };
      const pick=()=>{if(!state.busy&&!changing)$("nuEntryFile")?.click()};
      if($("nuEntryPhotoPick"))$("nuEntryPhotoPick").onclick=pick;
      if($("nuEntryRemovePhoto"))$("nuEntryRemovePhoto").onclick=()=>{if(!state.busy&&!changing){state.photo="";render()}};
      if($("nuEntryFile"))$("nuEntryFile").onchange=async e=>{
        const file=e.target.files?.[0];if(!file)return;
        e.target.value=""; // Allow choosing the same file again after cancelling.
        const err=$("nuEntryError"),finish=$("nuEntryFinish");
        if(!file.type.startsWith("image/")||file.size>20*1024*1024){err.textContent="Elegí una imagen de hasta 20 MB.";return}
        state.busy=true;finish.disabled=true;err.textContent="Preparando foto…";
        let url="";
        try{
          url=URL.createObjectURL(file);
          const image=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=url});
          if(!image.naturalWidth||!image.naturalHeight)throw Error("Invalid image");
          if(!overlay.isConnected||state.step!==3)return;
          const result=await adjustProfilePhoto(image,overlay);
          if(!overlay.isConnected||state.step!==3)return;
          state.busy=false;
          if(result){state.photo=photoUrl(result);if(!state.photo)throw Error("Invalid photo");render()}
          else{finish.disabled=false;err.textContent=""}
        }catch{if(overlay.isConnected&&state.step===3){err.textContent="No pudimos leer esa imagen. Probá con otra foto.";finish.disabled=false}}
        finally{state.busy=false;if(url)URL.revokeObjectURL(url)}
      };
      if($("nuEntryFinish"))$("nuEntryFinish").onclick=finish;
      overlay.querySelector(".nu-entry-body")?.scrollTo?.(0,0);
    }
    function finish(){
      if(changing||state.busy||!state.name||!state.lastName||!state.country)return;
      if(isDemo){closeDemo();return}
      const current=getProfile(),firstProfile=!current;
      if(isEdit&&existing?.userId&&current?.userId!==existing.userId){$("nuEntryError").textContent="El perfil cambió. Cerrá esta pantalla y volvé a abrirla.";return}
      const profile={...current,name:state.name,lastName:state.lastName,country:state.country,profilePhoto:state.photo,
        timezone:current?.timezone||detectedTimezone(),notificationTime:current?.notificationTime||"07:00",
        objective:current?.objective||"",startedAt:current?.startedAt||new Date().toISOString(),updatedAt:new Date().toISOString()};
      try{saveProfile(profile)}catch{$("nuEntryError").textContent="No se pudo guardar el perfil. Revisá el almacenamiento del dispositivo.";return}
      clearEntryQuery();
      if(firstProfile){resetRoutineForNewUser();window.location.reload();return}
      window.dispatchEvent(new CustomEvent("routine-profile-updated",{detail:profile}));
      removeOverlay();renderProfileUI();
    }
    render();
  }

  function renderGreeting(profile) {
    const greeting = document.getElementById("homeGreeting");
    if (greeting && profile?.name) {
      greeting.textContent = `Hola, ${profile.name}`;
    }
  }

  function renderProfileUI() {
    const profile = getProfile();
    if (!profile) return;

    renderGreeting(profile);
  }

  window.addEventListener("routine-profile-synced", event => {
    const profile = event.detail || getProfile();
    if (!profile) return;

    renderGreeting(profile);
  });

  function init() {
    // Guardamos el flag antes de limpiar el query string.
    // Así ?newuser=1 siempre fuerza el onboarding incluso si después
    // history.replaceState() elimina el parámetro de la URL.
    const isNewUserTest = params.get("newuser") === "1";
    const isForcedOnboarding = params.get("onboarding") === "1";

    // Demo never resets or saves the real user profile.
    if (params.get("onboarding") === "demo" || isNewUserTest) {
      openOnboarding({ mode: "demo" });
      return;
    }

    if (!previewMode && showInstallationGate()) {
      return;
    }

    const profile = getProfile();

    // ?onboarding=1 sirve para abrir el onboarding manualmente sin
    // borrar el progreso. Si ya existe perfil, lo abre en edición.
    if (isForcedOnboarding) {
      openOnboarding({ mode: profile ? "edit" : "create" });
      return;
    }

    if (profile) {
      renderProfileUI();
      return;
    }

    if (previewMode) {
      return;
    }

    openOnboarding({ mode: "create" });
  }

  window.RoutineOnboarding = {
    getProfile,
    open: openOnboarding
  };

  try {
    init();
  } finally {
    document.documentElement.classList.remove("nu-onboarding-pending");
  }
})();
