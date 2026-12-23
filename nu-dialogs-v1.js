/* Accessible app dialogs for confirmations, notices and selectable links. */
(function () {
  "use strict";
  function show(message, options = {}) {
    return new Promise(resolve => {
      const dialog = document.createElement("dialog");
      dialog.className = "nu-app-dialog";
      dialog.setAttribute("aria-labelledby", "nu-app-dialog-title");
      const title = document.createElement("h2");
      title.id = "nu-app-dialog-title";
      title.textContent = options.title || (options.confirm ? "Confirmar acción" : "Aviso");
      const text = document.createElement("p");
      text.textContent = message;
      const actions = document.createElement("div");
      actions.className = "nu-app-dialog-actions";
      if (options.value !== undefined) {
        const input = document.createElement("input");
        input.type = "text"; input.readOnly = true; input.value = options.value;
        input.setAttribute("aria-label", message);
        dialog.append(title, text, input);
        input.addEventListener("focus", () => input.select());
      } else dialog.append(title, text);
      if (options.confirm) {
        const cancel = document.createElement("button");
        cancel.type = "button"; cancel.textContent = "Cancelar";
        cancel.addEventListener("click", () => dialog.close("cancel"));
        actions.append(cancel);
      }
      const accept = document.createElement("button");
      accept.type = "button"; accept.className = "nu-app-dialog-primary";
      accept.textContent = options.confirm ? "Eliminar" : "Entendido";
      if (options.confirm && options.actionLabel) accept.textContent = options.actionLabel;
      accept.addEventListener("click", () => dialog.close("accept"));
      actions.append(accept); dialog.append(actions); document.body.append(dialog);
      dialog.addEventListener("close", () => {
        const accepted = dialog.returnValue === "accept";
        dialog.remove(); resolve(accepted);
      }, {once:true});
      try {
        dialog.showModal();
        if (options.confirm) actions.querySelector("button").focus();
        else if (options.value !== undefined) { const input = dialog.querySelector("input"); input.focus(); input.select(); }
        else accept.focus();
      } catch { dialog.remove(); resolve(false); }
    });
  }
  window.NuDialogs = {
    confirm: (message, options = {}) => show(message, {...options, confirm:true}),
    alert: message => show(message),
    copy: (message, value) => show(message, {value, title:"Copiar enlace"})
  };
})();
