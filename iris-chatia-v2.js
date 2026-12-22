(() => {
  "use strict";
  const icon = name => {
    const paths = {
      dots: '<circle cx="5" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="19" cy="12" r="1.7" fill="currentColor"/>',
      grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/>',
      trash: '<path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 10v7M14 10v7"/>'
    };
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
  };
  function reveal(node) {
    const thread = document.getElementById("botThread");
    if (!thread || !node?.isConnected) return;
    requestAnimationFrame(() => {
      if (!node.isConnected) return;
      const top = node.getBoundingClientRect().top - thread.getBoundingClientRect().top + thread.scrollTop;
      thread.scrollTo({ top: Math.max(0, top - 8), behavior: "smooth" });
    });
  }
  function dismiss(kind) {
    document.querySelectorAll("#botThread .iris-inline-message").forEach(node => {
      if (!kind || node.dataset.irisInline === kind) node.remove();
    });
  }
  function mount(kind) {
    const thread = document.getElementById("botThread");
    if (!thread) return null;
    dismiss();
    const message = document.createElement("div");
    message.className = "bot-message bot-message-bot iris-inline-message";
    message.dataset.irisInline = kind;
    const panel = document.createElement("section");
    panel.className = "iris-inline-panel";
    panel.setAttribute("aria-label", kind === "clear" ? "Confirmar limpieza" : "Accesos rápidos");
    message.append(panel);
    thread.append(message);
    reveal(message);
    return panel;
  }
  window.NuIrisInline = { mount, dismiss, reveal };
  function setup() {
    const view = document.getElementById("view-bot");
    if (!view) return;
    const actions = view.querySelector(".bot-header-actions");
    const quick = view.querySelector("#botShortcutsBtn");
    const clear = view.querySelector("#botClearBtn");
    const form = view.querySelector("#botForm");
    const input = view.querySelector("#botInput");
    const send = form?.querySelector(".bot-send");
    if (!actions || !quick || !clear || !form || !input || !send || !form.parentElement) return;

    const field = document.createElement("div");
    field.className = "iris-compose-field";
    form.insertBefore(field, input);
    field.append(input, send);

    const toolbar = document.createElement("div");
    toolbar.className = "iris-chat-tools";
    toolbar.setAttribute("aria-label", "Herramientas de Iris");
    quick.className = "iris-quick-trigger";
    quick.innerHTML = icon("grid") + "<span>Accesos rápidos</span>";
    quick.setAttribute("aria-label", "Abrir accesos rápidos");
    const clearTool = document.createElement("button");
    clearTool.type = "button";
    clearTool.className = "iris-clear-tool";
    clearTool.innerHTML = icon("trash") + "<span>Limpiar chat</span>";
    clearTool.onclick = () => clear.click();
    toolbar.append(quick, clearTool);
    form.parentElement.insertBefore(toolbar, form);

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "iris-menu-toggle";
    toggle.innerHTML = icon("dots");
    toggle.setAttribute("aria-label", "Opciones de Iris");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", "irisOptionsMenu");
    const menu = document.createElement("div");
    menu.id = "irisOptionsMenu";
    menu.className = "iris-options-menu";
    menu.hidden = true;
    const access = document.createElement("button");
    access.type = "button";
    access.textContent = "Accesos rápidos";
    const reset = document.createElement("button");
    reset.type = "button";
    reset.textContent = "Limpiar conversación";
    const hiddenControl = document.createElement("div");
    hiddenControl.hidden = true;
    hiddenControl.style.display = "none";
    hiddenControl.append(clear);
    menu.append(access, reset, hiddenControl);
    actions.append(toggle, menu);
    function closeMenu() {
      menu.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
    }
    toggle.onclick = () => {
      const open = menu.hidden;
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      reset.disabled = !view.querySelector(".bot-card.has-conversation");
    };
    access.onclick = () => { closeMenu(); window.openBotQuickAccess?.(); };
    reset.onclick = () => { closeMenu(); clear.click(); };
    document.addEventListener("click", event => {
      if (!actions.contains(event.target)) closeMenu();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !menu.hidden) { closeMenu(); toggle.focus(); }
    });

    clear.addEventListener("click", event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      closeMenu();
      if (!view.querySelector(".bot-card.has-conversation")) return;
      const panel = mount("clear");
      if (!panel) return;
      panel.classList.add("iris-inline-clear");
      panel.innerHTML = `<div class="iris-inline-clear-heading">
        <span class="iris-inline-clear-icon">${icon("trash")}</span>
        <h3>¿Limpiar conversación?</h3>
      </div>
      <p>Se borrarán los mensajes de este dispositivo. Los recursos guardados se conservan.</p>
      <div class="iris-inline-clear-actions">
        <button type="button" class="iris-inline-cancel">Cancelar</button>
        <button type="button" class="iris-inline-confirm">Limpiar chat</button>
      </div>`;
      panel.querySelector(".iris-inline-cancel").onclick = () => {
        dismiss("clear");
        clearTool.focus({ preventScroll: true });
      };
      panel.querySelector(".iris-inline-confirm").onclick = () => {
        dismiss("clear");
        if (typeof resetBotConversation === "function") resetBotConversation({ focus: false });
        const greeting = document.querySelector("#botThread .iris-welcome h2");
        if (greeting) { greeting.tabIndex = -1; greeting.focus({ preventScroll: true }); }
      };
    }, true);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup, { once: true });
  else setup();
})();