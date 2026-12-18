(() => {
  const PROFILE_KEY = "routineUserProfile";

  function emit(name, detail) {
    window.dispatchEvent(
      new CustomEvent(name, { detail })
    );
  }

  function getProfile() {
    try {
      return JSON.parse(
        localStorage.getItem(PROFILE_KEY) || "null"
      );
    } catch (e) {
      return null;
    }
  }

  function saveProfile(profile) {
    localStorage.setItem(
      PROFILE_KEY,
      JSON.stringify(profile)
    );
  }

  function createUserId() {
    if (
      window.crypto &&
      typeof window.crypto.randomUUID === "function"
    ) {
      return window.crypto.randomUUID();
    }

    return (
      "usr_" +
      Date.now().toString(36) +
      "_" +
      Math.random().toString(36).slice(2)
    );
  }

  function ensureUserId(profile = getProfile()) {
    if (!profile) return null;

    if (!profile.userId) {
      profile.userId = createUserId();
      saveProfile(profile);
    }

    return profile;
  }

  function getLocalRoutineState() {
    try {
      return JSON.parse(
        localStorage.getItem("routineState") ||
        JSON.stringify({
          currentDay: 1,
          openedDays: {},
          nextUnlockAt: null
        })
      );
    } catch (e) {
      return {
        currentDay: 1,
        openedDays: {},
        nextUnlockAt: null
      };
    }
  }

  function getCompletedDays() {
    const days = [];

    for (let day = 1; day <= 30; day++) {
      if (
        localStorage.getItem(
          `day${day}Complete`
        ) === "1"
      ) {
        days.push(day);
      }
    }

    return days;
  }

  function getCompletedAtByDay() {
    const completedAtByDay = {};

    for (let day = 1; day <= 30; day++) {
      const value =
        Number(
          localStorage.getItem(
            `day${day}CompletedAt`
          )
        );

      if (Number.isFinite(value) && value > 0) {
        completedAtByDay[day] = value;
      }
    }

    return completedAtByDay;
  }

  async function request(path, options = {}) {
    const response = await fetch(path, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      }
    });

    const payload = await response
      .json()
      .catch(() => ({}));

    if (!response.ok) {
      const message =
        payload.error ||
        `Error HTTP ${response.status}`;

      throw new Error(message);
    }

    return payload;
  }

  async function requestWithTimeoutV1(
    path,
    options = {},
    timeoutMs = 15000
  ) {
    if (typeof AbortController === "undefined") {
      return request(path, options);
    }

    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      timeoutMs
    );

    try {
      return await request(path, {
        ...options,
        signal: controller.signal
      });
    } catch (error) {
      if (controller.signal.aborted) {
        const timeoutError =
          new Error("Tiempo de espera de sincronización agotado.");
        timeoutError.name = "TimeoutError";
        throw timeoutError;
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }

  function syncProfileFromState(state) {
    if (
      !state?.profile ||
      !state?.userId
    ) {
      return;
    }

    const current =
      getProfile() || {};

    const synced = {
      ...current,
      userId:
        state.userId,
      name:
        state.profile.name,
      country:
        state.profile.country,
      timezone:
        state.profile.timezone,
      notificationTime:
        state.profile.notificationTime,
      startedAt:
        current.startedAt ||
        new Date().toISOString(),
      updatedAt:
        new Date().toISOString()
    };

    saveProfile(synced);

    emit(
      "routine-profile-synced",
      synced
    );
  }

  function publishState(state) {
    if (!state) return;

    syncProfileFromState(state);

    emit(
      "backend-state-updated",
      state
    );
  }

  async function bootstrapFromLocal() {
    let profile = getProfile();

    if (!profile) {
      return null;
    }

    profile = ensureUserId(profile);

    const payload = await requestWithTimeoutV1(
      "/api/bootstrap",
      {
        method: "POST",
        body: JSON.stringify({
          profile: {
            userId: profile.userId,
            name: profile.name,
            country: profile.country,
            objective: profile.objective,
            timezone: profile.timezone,
            notificationTime: profile.notificationTime,
            startedAt: profile.startedAt,
            updatedAt: profile.updatedAt
          },
          localState:
            getLocalRoutineState(),
          completedDays:
            getCompletedDays(),
          completedAtByDay:
            getCompletedAtByDay()
        })
      }
    );

    publishState(payload.state);

    let productBootstrapRecovered = true;

    await bootstrapProductRoutinesV98().catch(async error => {
      console.warn(
        "Bootstrap de productos no disponible. Se inicia reconciliación durable.",
        error
      );

      const recovery =
        await progressSyncControllerV1
          ?.reconcile("product-bootstrap-failed");

      productBootstrapRecovered =
        !recovery?.error;

      return null;
    });

    emit(
      "backend-status",
      {
        connected: true,
        partial: !productBootstrapRecovered
      }
    );

    return payload.state;
  }

  async function getState() {
    const profile =
      ensureUserId();

    if (!profile?.userId) {
      return null;
    }

    const payload = await request(
      `/api/state/${encodeURIComponent(
        profile.userId
      )}`
    );

    publishState(payload.state);

    return payload.state;
  }

  async function openDay(day) {
    const profile =
      ensureUserId();

    if (!profile?.userId) {
      return null;
    }

    const payload = await request(
      "/api/routine/open",
      {
        method: "POST",
        body: JSON.stringify({
          userId: profile.userId,
          day
        })
      }
    );

    publishState(payload.state);

    return payload.state;
  }

  async function completeDay(day) {
    const profile =
      ensureUserId();

    if (!profile?.userId) {
      return null;
    }

    const payload = await request(
      "/api/routine/complete",
      {
        method: "POST",
        body: JSON.stringify({
          userId: profile.userId,
          day
        })
      }
    );

    publishState(payload.state);

    return payload.state;
  }

  async function updateProfile(profile) {
    profile =
      ensureUserId(profile);

    if (!profile?.userId) {
      return null;
    }

    const payload = await request(
      `/api/profile/${encodeURIComponent(
        profile.userId
      )}`,
      {
        method: "PATCH",
        body: JSON.stringify({
          name: profile.name,
          country: profile.country,
          timezone: profile.timezone,
          notificationTime:
            profile.notificationTime
        })
      }
    );

    publishState(payload.state);

    await getProductRoutineStatesV136()
      .catch(error => {
        console.warn(
          "No se pudo refrescar el horario de las rutinas de producto.",
          error
        );
        return null;
      });

    return payload.state;
  }

  async function demoAdvance() {
    const profile =
      ensureUserId();

    if (!profile?.userId) {
      return null;
    }

    const payload = await request(
      "/api/routine/demo-advance",
      {
        method: "POST",
        body: JSON.stringify({
          userId: profile.userId
        })
      }
    );

    publishState(payload.state);

    return payload.state;
  }

  async function health() {
    return request("/api/health");
  }



  // NU APP · SINCRONIZACIÓN MULTIRUTINA V98
  const PRODUCT_ROUTINE_IDS_V98 = Object.keys(window.NuProductRoutines);

  function getLocalProductRoutinesV98() {
    const routines = {};
    PRODUCT_ROUTINE_IDS_V98.forEach(routineId => {
      const totalDays = window.NuProductRoutines[routineId].totalDays;
      let local = { currentDay: 1, openedDays: {} };
      try {
        local = JSON.parse(localStorage.getItem(window.NuProductStorage.stateKey(routineId)) || "null") || local;
      } catch (error) { void error; }
      const completedDays = [];
      const completedAtByDay = {};
      for (let day = 1; day <= totalDays; day++) {
        if (localStorage.getItem(window.NuProductStorage.completeKey(routineId, day)) === "1") {
          completedDays.push(day);
        }

        const completedAt =
          Number(
            localStorage.getItem(
              window.NuProductStorage.completedAtKey(routineId, day)
            )
          );

        if (Number.isFinite(completedAt) && completedAt > 0) {
          completedAtByDay[day] = completedAt;
        }
      }
      routines[routineId] = {
        currentDay: Math.max(1, Math.min(totalDays, Number(local.currentDay || 1))),
        openedDays: local.openedDays || {},
        completedDays,
        completedAtByDay
      };
    });
    return routines;
  }

  function publishProductRoutineStatesV98(state) {
    if (state && (!state.userId || state.userId === getProfile()?.userId)) emit("product-routines-state-updated", state);
  }

  async function bootstrapProductRoutinesV98() {
    const profile = ensureUserId();
    if (!profile?.userId) return null;
    const payload = await requestWithTimeoutV1("/api/product-routines/bootstrap", {
      method: "POST",
      body: JSON.stringify({
        userId: profile.userId,
        routines: getLocalProductRoutinesV98()
      })
    });
    publishProductRoutineStatesV98(payload.state);
    return payload.state;
  }

  async function getProductRoutineStatesV136() {
    const profile = ensureUserId();
    if (!profile?.userId) return null;

    const payload = await request(
      `/api/product-routines/state/${encodeURIComponent(profile.userId)}`
    );

    publishProductRoutineStatesV98(payload.state);
    return payload.state;
  }

  async function openProductRoutineDay(routineId, day) {
    const profile = ensureUserId();
    if (!profile?.userId) return null;
    const payload = await request("/api/product-routines/open", {
      method: "POST",
      body: JSON.stringify({ userId: profile.userId, routineId, day })
    });
    publishProductRoutineStatesV98(payload.state);
    return payload.state;
  }

  async function completeProductRoutineDay(routineId, day) {
    const profile = ensureUserId();
    if (!profile?.userId) return null;
    const payload = await request("/api/product-routines/complete", {
      method: "POST",
      body: JSON.stringify({ userId: profile.userId, routineId, day })
    });
    publishProductRoutineStatesV98(payload.state);
    return payload.state;
  }


  // NU APP · SINCRONIZACIÓN DURABLE DE PROGRESO V1
  async function transportProgressSyncV1(payload) {
    return requestWithTimeoutV1(
      "/api/progress/sync",
      {
        method: "POST",
        body: JSON.stringify({
          userId: payload.userId,
          operations: payload.operations
        })
      }
    );
  }

  const progressSyncFactoryV1 =
    window.NuRoutineProgressSyncV1
      ?.createRoutineProgressSyncV1;

  const progressSyncControllerV1 =
    typeof progressSyncFactoryV1 === "function"
      ? progressSyncFactoryV1({
          storage: localStorage,
          getUserId: () => getProfile()?.userId || null,
          isVisible: () =>
            typeof document === "undefined" ||
            document.visibilityState !== "hidden",
          isOnline: () =>
            typeof navigator === "undefined" ||
            navigator.onLine !== false,
          transport: transportProgressSyncV1,
          publishCanonical: publishState,
          publishProducts: publishProductRoutineStatesV98,
          warn: error => {
            console.warn(
              "No se pudo sincronizar el progreso pendiente.",
              error
            );
          }
        })
      : null;

  function migrateLegacyPendingProgressV1() {
    const profile = ensureUserId();
    const collect =
      window.NuRoutineProgressSyncV1
        ?.collectLegacyCurrentCompletionsV1;

    if (
      !profile?.userId ||
      !progressSyncControllerV1 ||
      typeof collect !== "function"
    ) {
      return 0;
    }

    const migrationKey =
      `nuapp:routine-progress-legacy-migrated:v1:${profile.userId}`;

    if (
      localStorage.getItem(migrationKey) === "1"
    ) {
      return 0;
    }

    let migrated = 0;

    try {
      const operations =
        collect(
          localStorage,
          profile.userId
        );

      for (const operation of operations) {
        try {
          progressSyncControllerV1
            .recordCompletion(operation);
          migrated += 1;
        } catch (error) {
          console.warn(
            "Se ignoró evidencia inválida durante la migración legacy.",
            error
          );
        }
      }
    } catch (error) {
      console.warn(
        "No se pudo leer la evidencia para la migración legacy.",
        error
      );
    } finally {
      localStorage.setItem(
        migrationKey,
        "1"
      );
    }

    return migrated;
  }


  function queueRoutineCompletion(
    routineId,
    day,
    completedAt = Date.now()
  ) {
    const profile = ensureUserId();

    if (
      !profile?.userId ||
      !progressSyncControllerV1
    ) {
      return null;
    }

    const operation =
      progressSyncControllerV1
        .recordCompletion({
          routineId,
          day,
          completedAt
        });

    progressSyncControllerV1
      .flush("completion")
      .catch(error => {
        console.warn(
          "No se pudo iniciar la sincronización del progreso.",
          error
        );
      });

    return operation;
  }

  function isRoutineCompletionPending(
    routineId,
    day
  ) {
    return Boolean(
      progressSyncControllerV1
        ?.isCompletionPending(
          routineId,
          day
        )
    );
  }

  function flushRoutineProgress(
    reason = "active"
  ) {
    if (!progressSyncControllerV1) {
      return Promise.resolve(null);
    }

    return progressSyncControllerV1
      .onResume(reason);
  }


  // NU APP · COORDINADOR ÚNICO DE PROGRESO V2
  // Toda reconciliación de rutinas pasa por /api/progress/sync.
  function refreshActiveState(
    reason = "active",
    { force = false } = {}
  ) {
    if (!progressSyncControllerV1) {
      return Promise.resolve(null);
    }

    if (force) {
      return progressSyncControllerV1
        .reconcile(reason);
    }

    return progressSyncControllerV1
      .onResume(reason);
  }

  window.addEventListener(
    "backend-state-updated",
    event => {
      progressSyncControllerV1
        ?.rememberCanonical(event.detail);
    }
  );

  window.addEventListener(
    "product-routines-state-updated",
    event => {
      progressSyncControllerV1
        ?.rememberProducts(event.detail);
    }
  );

  if (typeof document !== "undefined") {
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.visibilityState === "visible") {
          progressSyncControllerV1
            ?.onResume("visibilitychange");
        } else {
          progressSyncControllerV1
            ?.suspend();
        }
      }
    );
  }

  window.addEventListener(
    "pageshow",
    () => {
      progressSyncControllerV1
        ?.onResume("pageshow");
    }
  );

  window.addEventListener(
    "focus",
    () => {
      progressSyncControllerV1
        ?.onResume("focus");
    }
  );

  window.addEventListener(
    "online",
    () => {
      progressSyncControllerV1
        ?.onResume("online");
    }
  );


  window.BackendAPI = {
    bootstrapFromLocal,
    getState,
    openDay,
    completeDay,
    bootstrapProductRoutinesV98,
    getProductRoutineStatesV136,
    openProductRoutineDay,
    completeProductRoutineDay,
    updateProfile,
    demoAdvance,
    health,
    refreshActiveState,
    queueRoutineCompletion,
    isRoutineCompletionPending,
    flushRoutineProgress,
    ensureUserId,
    getProfile
  };


  window.addEventListener(
    "routine-profile-updated",
    event => {
      const profile =
        event.detail ||
        getProfile();

      if (!profile) return;

      updateProfile(profile)
        .catch(error => {
          console.warn(
            "No se pudo sincronizar el perfil con el backend.",
            error
          );
        });
    }
  );

  window.addEventListener(
    "DOMContentLoaded",
    () => {
      if (!getProfile()) return;

      migrateLegacyPendingProgressV1();

      bootstrapFromLocal()
        .then(() => {
          return progressSyncControllerV1
            ?.flush("startup-pending");
        })
        .catch(error => {
          console.warn(
            "Bootstrap no disponible. Se inicia reconciliación durable.",
            error
          );

          emit(
            "backend-status",
            {
              connected: false,
              error: error.message
            }
          );

          return progressSyncControllerV1
            ?.reconcile("bootstrap-failed");
        });
    }
  );
})();
