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

    const dialog = document.createElement("dialog");
    dialog.className = "iris-clear-dialog";
    dialog.setAttribute("aria-labelledby", "irisClearTitle");
    dialog.setAttribute("aria-describedby", "irisClearDescription");
    dialog.innerHTML = `<div class="iris-clear-dialog-content">
      <div class="iris-clear-dialog-icon">${icon("trash")}</div>
      <h2 id="irisClearTitle">¿Limpiar conversación?</h2>
      <p id="irisClearDescription">Se borrarán los mensajes de este dispositivo. Los recursos que guardaste se conservan.</p>
      <div class="iris-clear-dialog-actions">
        <button type="button" class="iris-clear-cancel">Cancelar</button>
        <button type="button" class="iris-clear-confirm">Limpiar chat</button>
      </div></div>`;
    document.body.append(dialog);
    let returnFocus = null;
    let confirmed = false;
    clear.addEventListener("click", event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      closeMenu();
      if (dialog.open || !view.querySelector(".bot-card.has-conversation")) return;
      confirmed = false;
      returnFocus = document.activeElement === reset ? toggle : document.activeElement;
      dialog.showModal();
      dialog.querySelector(".iris-clear-cancel").focus();
    }, true);
    dialog.querySelector(".iris-clear-cancel").onclick = () => dialog.close();
    dialog.querySelector(".iris-clear-confirm").onclick = () => {
      confirmed = true;
      if (typeof resetBotConversation === "function") resetBotConversation();
      dialog.close();
    };
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener("close", () => {
      if (confirmed) { input.focus({ preventScroll: true }); return; }
      if (returnFocus?.isConnected && returnFocus.getClientRects().length) returnFocus.focus({ preventScroll: true });
      else toggle.focus({ preventScroll: true });
      returnFocus = null;
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup, { once: true });
  else setup();
})();