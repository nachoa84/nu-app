importScripts("./notification-visual-v1.js?v=6");
const CACHE="nuapp-v314-dream-cover";


const CORE=[
  "./nu-dialogs-v1.js?v=1",
  "./nu-dialogs-v1.css?v=1",
  "./iris-ficha-viewer.js?v=nu-dialogs-1",
  "./iris-experience-v3.css?v=2",
  "./iris-experience-v3.js?v=2",
  "./assets/custom/iris-loi-cover-v3.webp",
  "./assets/custom/iris-sale-cover-v3.webp",
  "./assets/profile-products/photos-v7/renuspa-io.webp",
  "./assets/profile-products/photos-v8/smoothing-shampoo.webp",
  "./assets/profile-products/photos-v5/ageloc-facial-kit-ar-AR.webp",
  "./assets/profile-products/photos-v5/ageloc-piel-radiante-kit-ar-AR.webp",
  "./assets/profile-products/photos-v5/aha-glycolic-cleanser.webp",
  "./assets/profile-products/photos-v5/ap-24-toothpaste.webp",
  "./assets/profile-products/photos-v5/ar-1.webp",
  "./assets/profile-products/photos-v5/ar-2.webp",
  "./assets/profile-products/photos-v5/ar-3.webp",
  "./assets/profile-products/photos-v5/ar-4.webp",
  "./assets/profile-products/photos-v5/ar-5.webp",
  "./assets/profile-products/photos-v5/ar-6.webp",
  "./assets/profile-products/photos-v5/bienestar-prysm-io-kit-AR.webp",
  "./assets/profile-products/photos-v5/crema-gel-ha-vitamina-a.webp",
  "./assets/profile-products/photos-v5/es-1.webp",
  "./assets/profile-products/photos-v5/es-10.webp",
  "./assets/profile-products/photos-v5/es-11.webp",
  "./assets/profile-products/photos-v5/es-2.webp",
  "./assets/profile-products/photos-v5/es-3.webp",
  "./assets/profile-products/photos-v5/es-4.webp",
  "./assets/profile-products/photos-v5/es-5.webp",
  "./assets/profile-products/photos-v5/es-6.webp",
  "./assets/profile-products/photos-v5/es-7.webp",
  "./assets/profile-products/photos-v5/es-8.webp",
  "./assets/profile-products/photos-v5/es-9.webp",
  "./assets/profile-products/photos-v5/it-1.webp",
  "./assets/profile-products/photos-v5/it-2.webp",
  "./assets/profile-products/photos-v5/it-3.webp",
  "./assets/profile-products/photos-v5/it-4.webp",
  "./assets/profile-products/photos-v5/it-5.webp",
  "./assets/profile-products/photos-v5/it-6.webp",
  "./assets/profile-products/photos-v5/it-7.webp",
  "./assets/profile-products/photos-v5/it-8.webp",
  "./assets/profile-products/photos-v5/it-9.webp",
  "./assets/profile-products/photos-v5/kit-belleza-bienestar-ar.webp",
  "./assets/profile-products/photos-v5/kit-duo-rose-gold-ageloc.webp",
  "./assets/profile-products/photos-v5/kit-ritual-radiante-AR.webp",
  "./assets/profile-products/photos-v5/loi-kit-ar.webp",
  "./assets/profile-products/photos-v5/mx-1.webp",
  "./assets/profile-products/photos-v5/mx-10.webp",
  "./assets/profile-products/photos-v5/mx-11.webp",
  "./assets/profile-products/photos-v5/mx-12.webp",
  "./assets/profile-products/photos-v5/mx-13.webp",
  "./assets/profile-products/photos-v5/mx-14.webp",
  "./assets/profile-products/photos-v5/mx-2.webp",
  "./assets/profile-products/photos-v5/mx-3.webp",
  "./assets/profile-products/photos-v5/mx-4.webp",
  "./assets/profile-products/photos-v5/mx-5.webp",
  "./assets/profile-products/photos-v5/mx-6.webp",
  "./assets/profile-products/photos-v5/mx-7.webp",
  "./assets/profile-products/photos-v5/mx-8.webp",
  "./assets/profile-products/photos-v5/mx-9.webp",
  "./assets/profile-products/photos-v5/napca-hydrating-moisture-mist.webp",
  "./assets/profile-products/photos-v5/niacinamide-serum.webp",
  "./assets/profile-products/photos-v5/nutricentials-day-dream-protective-cream-spf-35.webp",
  "./assets/profile-products/photos-v5/nutricentials-in-balance-toner.webp",
  "./assets/profile-products/photos-v5/pe-1.webp",
  "./assets/profile-products/photos-v5/pe-10.webp",
  "./assets/profile-products/photos-v5/pe-11.webp",
  "./assets/profile-products/photos-v5/pe-12.webp",
  "./assets/profile-products/photos-v5/pe-13.webp",
  "./assets/profile-products/photos-v5/pe-14.webp",
  "./assets/profile-products/photos-v5/pe-2.webp",
  "./assets/profile-products/photos-v5/pe-3.webp",
  "./assets/profile-products/photos-v5/pe-4.webp",
  "./assets/profile-products/photos-v5/pe-5.webp",
  "./assets/profile-products/photos-v5/pe-6.webp",
  "./assets/profile-products/photos-v5/pe-7.webp",
  "./assets/profile-products/photos-v5/pe-8.webp",
  "./assets/profile-products/photos-v5/pe-9.webp",
  "./assets/profile-products/photos-v5/sunright-solar-screen.webp",
  "./assets/profile-products/photos-v5/us-1.webp",
  "./assets/profile-products/photos-v5/us-2.webp",
  "./assets/profile-products/photos-v5/us-3.webp",
  "./assets/profile-products/photos-v5/us-4.webp",
  "./assets/profile-products/photos-v5/us-5.webp",
  "./assets/profile-products/photos-v5/us-6.webp",
  "./assets/profile-products/photos-v5/us-7.webp",
  "./assets/profile-products/photos-v5/us-8.webp",
  "./assets/profile-products/photos-v5/us-9.webp",

  "./content-calendar-client-v1.js?v=1",
  "./mindset-daily-v1.js?v=9",
  "./mindset-daily-v1.css?v=9",
  "./product-content-v1.js?v=16-galvanic-faq",
  "./product-guides-data-v1.js?v=2-collagen-resources",
  "./product-guides-v1.js?v=8-video-cover-only",
  "./product-content-v1.css?v=10-video-covers",
  "./notification-visual-v1.js?v=6",
  "./notification-entry-v1.js?v=3",
  "./notification-entry-v1.css?v=1",
  "./assets/notifications/badge-v1.png?v=logo-v1",
  "./assets/notifications/call-v1.png",
  "./estrategia-europa.css?v=routine-replay-1",
  "./biblioteca-internacional-data.js?v=lumi-boost-1",
  "./biblioteca-internacional-iris.js?v=international-share-only-1",
  "./product-routine-config.js?v=5",
  "./supplements-content.js?v=7",
  "./supplements-view.js?v=content-calendar-1",
  "./supplements.css?v=9",
  "./assets/supplements/covers/colageno-10.png",
  "./assets/supplements/covers/lifepak-5.png",
  "./assets/supplements/covers/lifepak-elements-5.png",
  "./assets/supplements/covers/nubi-10.png",
  "./assets/supplements/covers/omega-10.png",
  "./assets/supplements/covers/prysm-5.png",
  "./",
  "./index.html",
  "./tokens.css?v=61b-progress-canonical",
  "./base.css?v=129-ios-horizontal-stability",
  "./splash.css?v=logo-v1",
  "./splash.js?v=single-logo-v1",
  "./navigation.css?v=81-home-navigation-legibility",
  "./app-navigation-floating-v1.css?v=20260830-floating-nav-v1",
  "./typography-poppins-v1.css?v=20260830-poppins-v1",
  "./home-redesign-v1.css?v=20260901-safe-area-gradient-v1",
  "./daily.css?v=109-routine-text-balanced",
  "./progress.css?v=20260901-progress-no-action-card-v1",
  "./media-preview.css?v=85a-media-legibility",
  "./shared.css?v=87-shared-ui-legibility",
  "./ui-core.css?v=143-iris-clean-2",
  "./notifications.css?v=86-notifications-legibility",
  "./foco-live.css?v=2",
  "./home.css?v=126-mobile-header-spacing",
  "./shell.css?v=61b-progress-canonical",
  "./bot.css?v=143-iris-layout-9",
  "./favorites.css?v=94-bot-folders",
  "./favorites-redesign-v1.css?v=146-wellspa-scale",
  "./bot-content.js?v=monthly-community-2",
  "./ui-core.js?v=mindset-view-1",
  "./nu-editorial-v15.css?v=40-pexels",
  "./journey-slider-v1.js?v=1",
  "./dream-board-v1.js?v=dream-collage-2",
  "./dream-board-v1.css?v=dream-collage-1",
  "./assets/vision-fonts/fredoka-bold.ttf",
  "./dream-feature-cards-v1.css?v=15-dream-cover",
  "./assets/dream-features/punta-cana.jpg",
  "./assets/dream-features/plane.webp",
  "./assets/dream-features/car.webp",
  "./assets/dream-features/family.webp",
  "./assets/dream-features/spring.webp",
  "./assets/dream-features/orlando-fondo.jpg",
  "./assets/dream-features/viaje-exito-tarjeta.png",
  "./assets/dream-features/mis-suenos-collage.webp",
  "./assets/dream-features/default-paris.webp",
  "./assets/dream-features/default-flight.webp",
  "./assets/dream-features/default-santorini.webp",
  "./nu-trip-player-v1.js?v=1",
  "./nu-products-markets-v1.js?v=2-us-price-guide",
  "./nu-products-v1.js?v=13-us-price-guide",
  "./nu-products-v1.css?v=8",
  "./nu-editorial-v15.js?v=81-dream-cover",
  "./routine-content.js?v=103a-unified-app-store",
  "./routine-content-collagen-8-30.js?v=63-collagen-30",
  "./routine-products-v92.js?v=routine-replay-1",
  "./assets/custom/lumispa-boost-home-lumispa.webp",
  "./assets/custom/lumispa-boost-home-boost.webp",
  "./multiroutine-v92.css?v=106e-lumispa-interior-image",
  "./routine-state.js?v=notification-7am-1",
  "./routine-sync.js?v=routine-replay-1",
  "./routine-replay-v1.js?v=1",
  "./iris-ai-client-escalation-v1.js?v=1",
  "./bot.js?v=160-iris-experience",
  "./assets/custom/nuskin-logo-icon.svg",
  "./assets/custom/foco-live-card.png",
  "./assets/catalogos/catalogo-europa-02-2026.pdf",
  "./bot-sales-training-v102.js?v=102b-no-duplicate",
  "./favorites.js?v=iris-saved-1",
  "./notifications.js?v=144-content-calendar",
  "./notifications-redesign-v2.js?v=143-no-legacy-css",
  "./foco-live.js?v=3",
  "./home-view.js?v=routine-replay-1",
  "./daily-view.js?v=no-content-favorites",
  "./routine-content-quality-v2.js?v=supplements-polish-1",
  "./routine-ui-polish-v1.js?v=supplements-polish-1",
  "./progress-view.js?v=content-calendar-1",
  "./media-preview.js?v=no-content-favorites",
  "./app.js?v=iris-saved-1",
  "./routine-progress-sync-v1.js?v=1-durable-progress-sync",
  "./backend-client.js?v=profile-local-photo-v1",
  "./push-client.js?v=62-content-calendar",
  "./onboarding.js?v=profile-crop-v1",
  "./onboarding.css?v=editorial-photo-v7",
  "./profile-photo-crop-v1.css?v=1",
  "./guide.css?v=119a-completion-lock",
  "./native-visual-v117.css?v=117-native-visual-polish",
  "./guide-content.js?v=61c-guide-prototype",
  "./guide-view.js?v=119a-completion-lock",
  "./manifest.webmanifest?v=logo-v1",
  "./assets/guide/logo-nu-comunidad-transparent.png",
  "./assets/guide/community/community-01.jpg",
  "./assets/guide/community/community-02.jpg",
  "./assets/guide/community/community-03.jpg",
  "./assets/guide/community/community-04.jpg",
  "./assets/guide/community/community-05.jpg",
  "./assets/custom/nu-brand-splash-v1.svg",
  "./icons/nuapp-logo.svg",

  "./icons/nuapp-favicon-32.png?v=logo-v1",
  "./icons/nuapp-favicon-48.png?v=logo-v1",
  "./icons/nuapp-apple-180.png?v=logo-v1",
  "./icons/nuapp-icon-192.png?v=logo-v1",
  "./icons/nuapp-icon-512.png?v=logo-v1",
  "./icons/nuapp-maskable-512.png?v=logo-v1",
  "./assets/custom/routine-collagen-home.png",
  "./assets/custom/routine-lumispa-home.png",
  "./assets/custom/routine-lumispa-hero-v4.png",
  "./assets/custom/routine-wellspa-hero-v3.png",
  "./assets/custom/routine-galvanicspa-hero-v3.png",
  "./assets/custom/routine-galvanicspa-hero-v4.png",
  "./assets/custom/routine-wellspa-home.jpg",
  "./assets/custom/routine-galvanicspa-home.webp",
  "./assets/custom/routine-pharmanex-home.png",
  "./assets/custom/collagen-day-hero.jpg",
  "./assets/D01_05_IMAGEN.jpg",
  "./assets/D01_06_IMAGEN.jpg",
  "./assets/D01_07_IMAGEN.jpg",
  "./assets/D01_08_VIDEO_POSTER.webp",

  "./assets/D02_05_IMAGEN.jpg",
  "./assets/D02_06_IMAGEN.jpg",
  "./assets/D02_07_IMAGEN.jpg",
  "./assets/D02_08_IMAGEN.jpg",
  "./assets/D02_09_IMAGEN.jpg",
  "./assets/D02_10_IMAGEN.jpg",
  "./assets/D02_11_IMAGEN.jpg",
  "./assets/D02_03_VIDEO_POSTER.webp",

  "./assets/D03_05_IMAGEN.jpg",
  "./assets/D03_06_IMAGEN.jpg",
  "./assets/D03_07_IMAGEN.jpg",
  "./assets/D03_08_IMAGEN.jpg",
  "./assets/D03_09_IMAGEN.jpg",
  "./assets/D03_10_IMAGEN.jpg",

  "./assets/D04_04_IMAGEN.jpg",
  "./assets/D04_05_IMAGEN.jpg",
  "./assets/D04_06_IMAGEN.jpg",
  "./assets/D04_07_IMAGEN.jpg",
  "./assets/D04_08_IMAGEN.jpg",
  "./assets/D04_09_VIDEO_POSTER.webp",

  "./assets/D05_02_IMAGEN.jpg",
  "./assets/D05_03_IMAGEN.jpg",
  "./assets/D05_04_IMAGEN.jpg",
  "./assets/D05_05_IMAGEN.jpg",
  "./assets/D05_06_IMAGEN.jpg",

  "./assets/D06_03_IMAGEN.jpg",
  "./assets/D06_04_IMAGEN.jpg",
  "./assets/D06_05_IMAGEN.jpg",
  "./assets/D06_06_IMAGEN.jpg",
  "./assets/D06_07_IMAGEN.jpg",
  "./assets/D06_08_VIDEO_POSTER.webp",

  "./assets/D07_04_IMAGEN.jpg",
  "./assets/D07_05_IMAGEN.jpg",
  "./assets/D07_06_IMAGEN.jpg",
  "./assets/D07_03_VIDEO_POSTER.webp",
  "./assets/D07_07_VIDEO_POSTER.webp"
];

self.addEventListener("install",event=>{
  // Preview siempre consulta el código en red: precachear más de cien
  // recursos aquí solo compite con la carga de medios durante las pruebas.
  if (self.location.hostname.endsWith("replit.dev")) return;
  event.waitUntil(
    caches.open(CACHE)
      .then(async cache=>{
        const results = await Promise.allSettled(
          CORE.map(url=>cache.add(url))
        );

        results.forEach((result,index)=>{
          if(result.status==="rejected"){
            console.warn(
              "[service-worker] No se pudo precachear:",
              CORE[index],
              result.reason
            );
          }
        });
      })
  );
});

self.addEventListener("message", event => {
  if (event.data?.type === "NUAPP_SKIP_WAITING_V142" || event.data?.type === "NUAPP_SKIP_WAITING_V143") {
    self.skipWaiting();
  }
});

self.addEventListener("activate",event=>{
  event.waitUntil(
    caches.keys().then(keys=>
      Promise.all(
        keys
          .filter(k=>k!==CACHE)
          .map(k=>caches.delete(k))
      )
    )
  );

  self.clients.claim();
});

function parseByteRange(rangeHeader, totalSize) {
  if (
    !rangeHeader ||
    !rangeHeader.toLowerCase().startsWith("bytes=") ||
    !Number.isFinite(totalSize) ||
    totalSize <= 0
  ) {
    return null;
  }

  const rawRange = rangeHeader.slice(6).split(",")[0].trim();
  const [rawStart = "", rawEnd = ""] = rawRange.split("-");

  let start;
  let end;
  if (rawStart === "") {
    const suffixLength = Number(rawEnd);

    if (!Number.isFinite(suffixLength) || suffixLength <= 0) {
      return null;
    }

    start = Math.max(totalSize - suffixLength, 0);
    end = totalSize - 1;
  } else {
    start = Number(rawStart);

    if (!Number.isFinite(start) || start < 0) {
      return null;
    }

    if (rawEnd === "") {
      end = totalSize - 1;
    } else {
      end = Number(rawEnd);

      if (!Number.isFinite(end)) {
        return null;
      }
    }
  }

  if (start >= totalSize || end < start) {
    return {
      unsatisfiable: true,
      totalSize
    };
  }

  end = Math.min(end, totalSize - 1);

  return {
    start,
    end,
    totalSize
  };
}

async function createPartialContentResponse(fullResponse, rangeHeader) {
  const buffer = await fullResponse.arrayBuffer();
  const totalSize = buffer.byteLength;
  const range = parseByteRange(rangeHeader, totalSize);

  if (!range || range.unsatisfiable) {
    return new Response(null, {
      status: 416,
      statusText: "Range Not Satisfiable",
      headers: {
        "Content-Range": `bytes */${totalSize}`,
        "Accept-Ranges": "bytes"
      }
    });
  }

  const chunk = buffer.slice(range.start, range.end + 1);
  const headers = new Headers(fullResponse.headers);

  headers.set("Accept-Ranges", "bytes");
  headers.set(
    "Content-Range",
    `bytes ${range.start}-${range.end}/${range.totalSize}`
  );
  headers.set("Content-Length", String(chunk.byteLength));
  headers.delete("Content-Encoding");

  return new Response(chunk, {
    status: 206,
    statusText: "Partial Content",
    headers
  });
}

async function handleRangeRequest(request) {
  const rangeHeader = request.headers.get("range");

  try {
    const networkResponse = await fetch(request);

    if (networkResponse.status === 206) {
      return networkResponse;
    }

    if (networkResponse.ok && networkResponse.status === 200) {
      const cache = await caches.open(CACHE);
      cache.put(request.url, networkResponse.clone()).catch(() => {});

      return createPartialContentResponse(
        networkResponse,
        rangeHeader
      );
    }
  } catch (error) {}

  const cached = await caches.match(request.url);

  if (cached && cached.ok && cached.status === 200) {
    return createPartialContentResponse(cached, rangeHeader);
  }

  return new Response(null, {
    status: 503,
    statusText: "Media unavailable offline"
  });
}

self.addEventListener("fetch",event=>{
  const req=event.request;

  if(req.method!=="GET") return;

  const requestUrl = new URL(req.url);
  const isSameOriginApi =
    requestUrl.origin === self.location.origin &&
    requestUrl.pathname.startsWith("/api/");

  // Los archivos de las rutinas son públicos y el servidor declara su
  // Cache-Control. Dejar al navegador usar su caché HTTP, sin almacenar MP4
  // completos en Cache Storage ni alterar pedidos Range (206 Partial Content).
  const isRoutineMediaApi =
    isSameOriginApi &&
    (
      requestUrl.pathname.startsWith("/api/routine-assets/") ||
      requestUrl.pathname.startsWith("/api/international-assets/") ||
      requestUrl.pathname.startsWith("/api/lumispa-boost-assets/")
    );

  if (isRoutineMediaApi && !req.headers.has("Authorization")) {
    event.respondWith(fetch(req));
    return;
  }

  // Usuario, progreso y demás API dinámicas siguen siempre desde servidor.
  // Nunca deben persistirse en la caché del navegador.
  if (isSameOriginApi) {
    event.respondWith(fetch(req, { cache: "no-store" }));
    return;
  }

  if(req.headers.has("range")){
    event.respondWith(
      handleRangeRequest(req)
    );
    return;
  }

  // Replit Preview (replit.dev) debe mostrar siempre el workspace actual.
  // Evitamos Cache Storage para que los cambios de desarrollo aparezcan
  // inmediatamente y no diverjan de la PWA publicada.
  if (self.location.hostname.endsWith("replit.dev")) {
    event.respondWith(fetch(req, { cache: "no-store" }));
    return;
  }

  if(req.mode==="navigate"){
    event.respondWith(
      fetch(req)
        .then(res=>{
          const copy=res.clone();

          caches.open(CACHE)
            .then(cache=>cache.put("./index.html",copy));

          return res;
        })
        .catch(()=>
          caches.match("./index.html")
            .then(cached=>cached || caches.match("./"))
        )
    );

    return;
  }

  const isCurrentCodeAsset =
    requestUrl.origin === self.location.origin &&
    /\.(css|js)$/i.test(requestUrl.pathname);

  // CSS y JavaScript se consultan primero en red. Si no hay conexión,
  // se usa la copia offline. Así una página nueva no queda mezclada con
  // código o estilos de una versión anterior.
  if (isCurrentCodeAsset) {
    event.respondWith(
      fetch(req, { cache: "no-store" })
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  const isVideoAsset = /\.(mp4|mov|m4v|webm)$/i.test(requestUrl.pathname);

  if (isVideoAsset) {
    event.respondWith(
      fetch(req)
        .catch(() => caches.match(req))
        .then(response =>
          response ||
          new Response(null, {
            status: 503,
            statusText: "Media unavailable offline"
          })
        )
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(cached=>
      cached ||
      fetch(req).then(res=>{
        const copy=res.clone();

        caches.open(CACHE)
          .then(cache=>cache.put(req,copy));

        return res;
      })
    )
  );
});

self.addEventListener(
  "push",
  event => {
    let data = {
      title:
        "Nu App",
      body:
        "Tenés una nueva actualización.",
      url: "/"
    };

    if (event.data) {
      try {
        data = {
          ...data,
          ...event.data.json()
        };
      } catch (error) {
        data.body =
          event.data.text();
      }
    }

    const tasks = [
      self.registration
        .showNotification(
          data.title,
          {
            body:
              data.body,
            ...self.nuNotificationVisual(data),
        data: {
          url:
            self.NuNotification.notificationDestination(data),
          notificationId:
            data.notificationId ||
            data.tag ||
            null,
          focoKind:
            data.focoKind ||
            null
        },
        tag:
          data.tag ||
          "rutina30",
        renotify: false
          }
        )
    ];

    if (data.focoEvent && data.focoKind) {
      tasks.push(
        self.clients
          .matchAll({
            type: "window",
            includeUncontrolled: true
          })
          .then(windowClients =>
            Promise.all(
              windowClients.map(client =>
                client.postMessage({
                  type: "NU_FOCO_EVENT",
                  payload: data
                })
              )
            )
          )
      );
    }

    if (
      self.navigator &&
      "setAppBadge" in
        self.navigator
    ) {
      tasks.push(
        self.navigator
          .setAppBadge(1)
          .catch(() => {})
      );
    }

    event.waitUntil(
      Promise.all(tasks)
    );
  }
);

self.addEventListener(
  "notificationclick",
  event => {
    event.notification.close();

    if (
      self.navigator &&
      "clearAppBadge" in
        self.navigator
    ) {
      self.navigator
        .clearAppBadge()
        .catch(() => {});
    }

    const rawUrl=event.notification.data?.url || "/";
    const route=rawUrl.startsWith("/#nu-notice=")?rawUrl:
      self.NuNotification.notificationDestination({url:rawUrl,focoKind:event.notification.data?.focoKind});
    const targetUrl=new URL(route,self.location.origin).href;

    event.waitUntil(
      clients
        .matchAll({
          type: "window",
          includeUncontrolled:
            true
        })
        .then(async windowClients => {
          for (const client of windowClients) {
            if (!("focus" in client)) continue;
            try {
              const navigated=await client.navigate(targetUrl);
              if(navigated) return await navigated.focus();
            } catch (_) {}
          }
          return clients.openWindow ? clients.openWindow(targetUrl) : null;
        })
    );
  }
);







