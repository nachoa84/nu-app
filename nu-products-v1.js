(() => {
  "use strict";
  const argentina = [["sunright-solar-screen","Sunright Solar Screen FPS 50+","Protección solar mineral de amplio espectro.",61770,49820,30],["kit-ritual-radiante-AR","Kit Ritual Radiante","Incluye limpiador AHA, suero de niacinamida y crema en gel HA & Vitamina A.",114260,96980,43],["nutricentials-in-balance-toner","Tónico In Balance","Tónico hidratante para aplicar después de la limpieza.",43760,37850,18],["niacinamide-serum","Suero de Niacinamida","Suero facial que ayuda a mejorar la apariencia del tono y los poros.",43840,37070,19],["aha-glycolic-cleanser","Limpiador AHA","Limpiador facial con ácido glicólico para exfoliación suave.",38530,32550,17],["crema-gel-ha-vitamina-a","Crema HA & Vitamina A","Crema en gel hidratante para el rostro.",38530,32550,17],["napca-hydrating-moisture-mist","NaPCA Moisture Mist","Bruma hidratante y refrescante.",30560,25710,11],["nutricentials-day-dream-protective-cream-spf-35","Day Dream SPF 35","Crema facial de día con protección solar SPF 35.",60050,48340,29],["ap-24-toothpaste","Pasta dental AP24","Pasta dental blanqueadora con flúor.",29990,25810,11],["ageloc-facial-kit-ar-AR","Kit ageLOC Facial","Incluye LumiSpa iO, Galvanic Spa y productos complementarios.",959630,899370,500],["ageloc-piel-radiante-kit-ar-AR","Kit ageLOC Piel Radiante","Kit de tecnologías y productos para el cuidado facial.",959630,899370,500],["kit-duo-rose-gold-ageloc","Kit Dúo iO Rose Gold","Combina LumiSpa iO Rose Gold y WellSpa iO con productos complementarios.",959630,899370,500],["kit-belleza-bienestar-ar","Kit Belleza & Bienestar","Incluye WellSpa iO, Galvanic Spa y productos complementarios.",959630,899370,500],["bienestar-prysm-io-kit-AR","Kit Bienestar Prysm iO","Incluye Prysm iO y productos de nutrición y cuidado de la piel.",1336160,1239190,500],["loi-kit-ar","Kit LOI","Kit con LumiSpa iO, Galvanic Spa, WellSpa iO, Boost y productos complementarios.",2001460,1807780,1000]];
  const markets = window.NuProductsMarkets || {};
  const marketOrder = ["ar", "mx", "it", "es", "pe", "us"];
  let market = "ar", catalog = argentina;
  const setMarket = (value) => {
    market = marketOrder.includes(value) && markets[value] ? value : "ar";
    catalog = market === "ar" ? [...argentina, ...(markets.ar?.products || [])] : markets[market].products;
  };
  try { setMarket(localStorage.getItem("nu-products-market") || "ar"); } catch { setMarket("ar"); }
  const icon = (name) => {
    const paths = {
      bag: "M5 8h14l1 13H4L5 8Zm4 1V6a3 3 0 0 1 6 0v3",
      back: "m14 5-7 7 7 7",
      search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm5-1.5L21 21",
      share: "M12 15V3m-5 5 5-5 5 5M5 13v7h14v-7",
      close: "m6 6 12 12M18 6 6 18",
      chevron: "m6 9 6 6 6-6",
      check: "m5 12 4 4L19 6",
      external: "M13 5h6v6m0-6-9 9M19 14v5H5V5h5"
    };
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + paths[name] + '"/></svg>';
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const money = (n) => {
    const currency = markets[market]?.currency || "ARS";
    const locale = {ar:"es-AR", mx:"es-MX", it:"it-IT", es:"es-ES", pe:"es-PE", us:"en-US"}[market];
    const amount = new Intl.NumberFormat(locale, {maximumFractionDigits:2}).format(n);
    return currency === "EUR" ? amount + " €" : (currency === "PEN" ? "S/ " : "$") + amount;
  };
  const normalize = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const image = (p) => p[0] === "us-8" ? "./assets/profile-products/photos-v7/renuspa-io.webp" : ["it-1", "es-2"].includes(p[0]) ? "./assets/profile-products/photos-v8/smoothing-shampoo.webp" : "./assets/profile-products/photos-v5/" + p[0] + ".webp";
  const detailImage = image;
  const source = (p) => p[6]?.url || "https://www.nuskin.com/ar/es/product/" + p[0];
  const isKit = (p) => p[6] ? p[6].kit : p[5] >= 500;
  let dialog, marketPicker, selected = null, filter = "all", query = "", listScroll = 0;
  function profileCard() {
    return '<button type="button" class="v15-action nu-products-entry" style="--card:#f7edbf" data-nu-products="open">' + icon("bag") + '<strong>Productos</strong></button>';
  }
  function ensureDialog() {
    if (dialog) return;
    dialog = document.createElement("dialog");
    dialog.className = "nu-products-dialog";
    dialog.setAttribute("aria-label", "Productos");
    document.body.append(dialog);
    dialog.addEventListener("cancel", e => {
      if (selected !== null) { e.preventDefault(); showList(true); }
    });
    dialog.addEventListener("close", () => {
      selected = null;
      if (marketPicker?.open) marketPicker.close();
      document.querySelector('[data-nu-products="open"]')?.focus({preventScroll:true});
    });
    dialog.addEventListener("click", onAction);
    dialog.addEventListener("input", e => {
      if (e.target.matches("[data-product-search]")) {
        query = e.target.value;
        renderGrid();
      }
    });
    dialog.addEventListener("error", e => {
      if (e.target.tagName === "IMG") { e.target.hidden = true; e.target.parentElement.classList.add("nu-product-no-image"); }
    }, true);
  }
  function openMarketPicker() {
    if (!marketPicker) {
      marketPicker = document.createElement("dialog");
      marketPicker.className = "nu-market-picker";
      marketPicker.setAttribute("aria-labelledby", "nu-market-picker-title");
      marketPicker.setAttribute("aria-describedby", "nu-market-picker-description");
      document.body.append(marketPicker);
      marketPicker.addEventListener("click", e => {
        if (e.target === marketPicker) { marketPicker.close(); return; }
        const choice = e.target.closest("[data-market-choice]");
        if (e.target.closest("[data-market-close]")) { marketPicker.close(); return; }
        if (!choice) return;
        const value = choice.dataset.marketChoice;
        if (!marketOrder.includes(value) || !markets[value]) return;
        if (value !== market) {
          setMarket(value);
          try { localStorage.setItem("nu-products-market", market); } catch {}
          filter = "all"; query = ""; listScroll = 0;
          showList();
        }
        marketPicker.close();
      });
      marketPicker.addEventListener("close", () => {
        dialog.querySelector('[data-product-action="market"]')?.focus({preventScroll:true});
      });
    }
    marketPicker.innerHTML = '<div class="nu-market-picker-content">' +
      '<div class="nu-market-picker-header"><div><h2 id="nu-market-picker-title">Elegir mercado</h2>' +
      '<p id="nu-market-picker-description">Seleccioná un país</p></div>' +
      '<button type="button" class="nu-market-picker-close" data-market-close aria-label="Cerrar selector">' + icon("close") + '</button></div>' +
      '<div class="nu-market-picker-grid">' + marketOrder.filter(m => markets[m]).map(m =>
        '<button type="button" class="nu-market-option" data-market-choice="' + m + '" aria-pressed="' + (m === market) + '">' +
        '<span class="nu-market-option-name">' + esc(markets[m].label) + '</span>' +
        '<span class="nu-market-option-currency">' + esc(markets[m].currency) + '</span>' +
        (m === market ? '<span class="nu-market-option-check">' + icon("check") + '</span>' : '') + '</button>'
      ).join("") + '</div></div>';
    if (!marketPicker.open) marketPicker.showModal();
    marketPicker.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
  }
  function header(title, back) {
    return '<header class="nu-products-header"><button type="button" class="nu-products-icon" data-product-action="' + back + '" aria-label="Volver">' + icon("back") + '</button><h1>' + title + '</h1></header>';
  }
  function renderGrid() {
    const grid = dialog.querySelector(".nu-products-grid");
    if (!grid) return;
    const items = catalog.filter(p => (filter === "all" || (filter === "kits" ? isKit(p) : !isKit(p))) &&
      normalize(p[1] + " " + p[0] + " " + p[5]).includes(normalize(query.trim())));
    grid.innerHTML = items.length ? items.map(p => {
      const i = catalog.indexOf(p);
      return '<button type="button" class="nu-product-card" data-product-action="detail" data-index="' + i + '">' +
        '<span class="nu-product-image"><img src="' + image(p) + '" alt="" loading="lazy"></span>' +
        '<strong>' + esc(p[1]) + '</strong></button>';
    }).join("") : '<p class="nu-products-empty">No encontramos productos con esa búsqueda.</p>';
  }
  function showList(restore = false) {
    selected = null;
    dialog.innerHTML = '<div class="nu-products-page">' + header("Productos.", "close") +
      '<div class="nu-products-market"><button type="button" class="nu-products-market-trigger" data-product-action="market" aria-haspopup="dialog">' +
      '<span>Mercado · ' + esc(markets[market]?.label || "Argentina") + '</span>' + icon("chevron") + '</button></div>' +
      '<label class="nu-products-search">' + icon("search") + '<input type="search" data-product-search placeholder="Buscar producto" aria-label="Buscar producto" value="' + esc(query) + '"></label>' +
      '<div class="nu-products-filters" aria-label="Filtrar productos">' +
      [["all","Todos"],["individual","Individuales"],["kits","Kits"]].map(([v,label]) =>
        '<button type="button" data-product-action="filter" data-filter="' + v + '" aria-pressed="' + (filter === v) + '">' + label + '</button>').join("") +
      '</div><div class="nu-products-grid"></div></div>';
    renderGrid();
    dialog.scrollTop = restore ? listScroll : 0;
    if (restore) dialog.querySelector('[data-index="' + dialog.dataset.lastIndex + '"]')?.focus({preventScroll:true});
  }
  function showDetail(i) {
    const p = catalog[i];
    if (!p) return;
    listScroll = dialog.scrollTop;
    selected = i;
    dialog.dataset.lastIndex = String(i);
    dialog.innerHTML = '<div class="nu-products-page nu-product-detail">' +
      '<div class="nu-product-back"><button type="button" class="nu-products-icon" data-product-action="list" aria-label="Volver a productos">' + icon("back") + '</button></div>' +
      '<div class="nu-product-detail-image"><img src="' + detailImage(p) + '" alt="' + esc(p[1]) + '"></div>' +
      '<section class="nu-product-info">' +
      (isKit(p) && p[5] > 0 ? '<span class="nu-product-points">' + p[5] + ' puntos</span>' : '') +
      '<h1 class="nu-product-detail-title">' + esc(p[1]) + '</h1><p class="nu-product-description">' + esc(p[2]) + '</p>' +
      '<section class="nu-product-prices" aria-label="Precios"><h2>Precios · ' + esc(markets[market]?.currency || "ARS") + '</h2>' +
      '<div><span>Precio público</span><strong>' + money(p[3]) + '</strong></div>' +
      '<div class="nu-member-price"><span>Precio miembro</span>' +
      (p[4] == null ? '<small>Consultar en Nu Skin</small>' : '<strong>' + money(p[4]) + '</strong>') + '</div>' +
      (p[6]?.priceAsOf ? '<p class="nu-product-price-date">Precios de referencia al 5 de agosto de 2025. Consultá la vigencia en Nu Skin.</p>' : '') + '</section>' +
      '<div class="nu-product-actions">' +
      '<button type="button" class="nu-product-share" data-product-action="share" aria-label="Compartir producto" title="Compartir">' + icon("share") + '</button>' +
      '<a class="nu-product-source" href="' + source(p) + '" target="_blank" rel="noopener noreferrer">Ver producto en Nu Skin ' + icon("external") + '</a></div>' +
      '<p class="nu-product-share-status" role="status"></p></section></div>';
    dialog.scrollTop = 0;
    dialog.querySelector('[data-product-action="list"]')?.focus({preventScroll:true});
  }
  async function share() {
    const p = catalog[selected];
    if (!p) return;
    const currency = markets[market]?.currency || "ARS";
    const text = p[1] + "\nPrecio público: " + money(p[3]) + " " + currency +
      (p[4] == null ? "" : "\nPrecio miembro: " + money(p[4]) + " " + currency) +
      (p[6]?.priceAsOf ? "\nPrecios de referencia al 5 de agosto de 2025." : "") + "\n" + source(p);
    const status = dialog.querySelector(".nu-product-share-status");
    try {
      if (navigator.share) { await navigator.share({title:p[1], text}); return; }
      if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); status.textContent = "Información copiada."; return; }
      status.textContent = text;
    } catch (e) {
      if (e.name !== "AbortError") status.textContent = text;
    }
  }
  function onAction(e) {
    const b = e.target.closest("[data-product-action]");
    if (!b) return;
    switch (b.dataset.productAction) {
      case "close": dialog.close(); break;
      case "market": openMarketPicker(); break;
      case "list": showList(true); break;
      case "detail": showDetail(Number(b.dataset.index)); break;
      case "filter":
        filter = b.dataset.filter;
        dialog.querySelectorAll("[data-filter]").forEach(el => el.setAttribute("aria-pressed", String(el === b)));
        renderGrid();
        break;
      case "share": share(); break;
    }
  }
  document.addEventListener("click", e => {
    if (!e.target.closest('[data-nu-products="open"]')) return;
    ensureDialog();
    filter = "all"; query = ""; listScroll = 0;
    showList();
    if (!dialog.open) dialog.showModal();
  });
  window.NuProducts = {profileCard};
})();



