(() => {
  "use strict";
  const dots = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>';
  const plus = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  function setup() {
    const view = document.getElementById("view-bot");
    if (!view) return;
    const actions = view.querySelector(".bot-header-actions");
    const quick = view.querySelector("#botShortcutsBtn");
    const clear = view.querySelector("#botClearBtn");
    const form = view.querySelector("#botForm");
    const input = view.querySelector("#botInput");
    const send = form?.querySelector(".bot-send");
    if (!actions || !quick || !clear || !form || !input || !send) return;
    const field = document.createElement("div");
    field.className = "iris-compose-field";
    form.insertBefore(field, input);
    field.append(input, send);
    quick.innerHTML = plus;
    quick.className = "iris-compose-plus";
    quick.setAttribute("aria-label", "Abrir accesos rápidos");
    form.insertBefore(quick, field);

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "iris-menu-toggle";
    toggle.innerHTML = dots;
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
    function close() {
      menu.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
    }
    toggle.onclick = () => {
      const open = menu.hidden;
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      reset.disabled = !view.querySelector(".bot-card.has-conversation");
    };
    access.onclick = () => { close(); window.openBotQuickAccess?.(); };
    reset.onclick = () => { close(); clear.click(); };
    document.addEventListener("click", event => {
      if (!actions.contains(event.target)) close();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !menu.hidden) { close(); toggle.focus(); }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup, { once: true });
  else setup();
})();