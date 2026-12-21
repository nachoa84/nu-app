const PRODUCT_ROUTINE_CONFIG = require("./product-routine-config");
const express = require("express");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const { Client: ObjectStorageClient } = require("@replit/object-storage");
const { Pool } = require("pg");
const webpush = require("web-push");
const {
  DateTime,
  IANAZone
} = require("luxon");
const {
  attachDeliveryIdentityV111,
  classifyPushErrorV111,
  endpointHashV111,
  logicalDeliveryKeyV111,
  retryDelayMsV111,
  sourceReferencesV111,
  summarizeDeliveryRowsV111
} = require("./notification-delivery-v111");
const {
  databasePoolOptionsV113,
  legacySchedulerEnabledV1
} = require("./runtime-config-v113");
const {
  shouldHonorRangeV114,
  shouldReturnNotModifiedV114
} = require("./http-cache-v114");
const {
  consumeSharedRateLimitV115
} = require("./shared-rate-limit-v115");
const {
  createPilotCryptoV0
} = require("./pilot-crypto-v0");
const {
  createPilotIdentityStoreV0
} = require("./pilot-identity-store-v0");
const {
  createPilotIdentityRoutesV0
} = require("./pilot-identity-routes-v0");
const {
  initializeIrisAiServerRuntimeV1
} = require("./iris-ai-server-runtime-v1");
const {
  createIrisAiUserRouteV1
} = require("./iris-ai-user-route-v1");

const { createJourneyRemindersV1 } = require("./journey-reminders-v1");

const app = express();

// Replit publica la app detrás de un proxy.
// Necesario para que req.ip represente al cliente real.
app.set("trust proxy", 1);

const PORT =
  Number(process.env.PORT || 3000);

const MAX_DAY =
  Number(process.env.MAX_DAY || 30);

const SCHEDULER_INTERVAL_MS =
  Math.max(
    Number(
      process.env.SCHEDULER_INTERVAL_MS ||
      30000
    ),
    5000
  );

const LEGACY_SCHEDULER_ENABLED =
  legacySchedulerEnabledV1(
    process.env
  );

const DATABASE_URL =
  process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error(
    "Falta DATABASE_URL. El frontend puede iniciar, pero el backend no podrá guardar datos."
  );
}

const poolOptionsV113 =
  databasePoolOptionsV113(
    DATABASE_URL,
    process.env
  );

const pool = poolOptionsV113
  ? new Pool(poolOptionsV113)
  : null;

const irisAiServerRuntimeV1 =
  initializeIrisAiServerRuntimeV1({
    pool,
    env: process.env,
    secrets: process.env,
    logError: console.error
  });


const VAPID_PUBLIC_KEY =
  process.env.VAPID_PUBLIC_KEY || "";

const VAPID_PRIVATE_KEY =
  process.env.VAPID_PRIVATE_KEY || "";

const VAPID_SUBJECT =
  process.env.VAPID_SUBJECT || "";

const ADMIN_TEST_TOKEN =
  process.env.ADMIN_TEST_TOKEN || "";

const CRON_SECRET =
  process.env.CRON_SECRET || "";

const ADMIN_TEST_ROUTES_ENABLED =
  String(
    process.env.ENABLE_ADMIN_TEST_ROUTES ||
    ""
  ).toLowerCase() === "true";

const DEMO_ROUTES_ENABLED =
  String(
    process.env.ENABLE_DEMO_ROUTES ||
    ""
  ).toLowerCase() === "true";

const PILOT_ENABLED =
  String(
    process.env.PILOT_ENABLED ||
    ""
  ).toLowerCase() === "true";

const PILOT_ADMIN_ROUTES_ENABLED =
  String(
    process.env.PILOT_ADMIN_ROUTES_ENABLED ||
    ""
  ).toLowerCase() === "true";

const IRIS_AI_USER_ROUTE_ENABLED =
  String(
    process.env.IRIS_AI_USER_ROUTE_ENABLED ||
    ""
  ).toLowerCase() === "true";

const PILOT_INVITATION_HMAC_KEY =
  process.env.PILOT_INVITATION_HMAC_KEY || "";

const PILOT_TOKEN_HMAC_KEY =
  process.env.PILOT_TOKEN_HMAC_KEY || "";

const PILOT_ADMIN_TOKEN =
  process.env.PILOT_ADMIN_TOKEN || "";

const PILOT_ADMIN_KEY_ID =
  process.env.PILOT_ADMIN_KEY_ID || "";

const EXTRA_ALLOWED_ORIGINS =
  new Set(
    String(
      process.env.ALLOWED_ORIGINS ||
      ""
    )
      .split(",")
      .map(value =>
        value.trim().replace(/\/$/, "")
      )
      .filter(Boolean)
  );

const { PUSH_NOTIFICATIONS_ENABLED } = require("./push-notifications-policy");
const pushConfigured =
  PUSH_NOTIFICATIONS_ENABLED &&
  Boolean(
    VAPID_PUBLIC_KEY &&
    VAPID_PRIVATE_KEY &&
    VAPID_SUBJECT
  );

if (pushConfigured) {
  webpush.setVapidDetails(
    VAPID_SUBJECT,
    VAPID_PUBLIC_KEY,
    VAPID_PRIVATE_KEY
  );
} else {
  console.warn(
    "Push no configurado. Faltan VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY o VAPID_SUBJECT."
  );
}

app.use(
  express.json({
    limit: "256kb"
  })
);

function normalizeOrigin(value) {
  try {
    const url =
      new URL(String(value || ""));

    return `${url.protocol}//${url.host}`;
  } catch (_) {
    return "";
  }
}

function sameHostOrigin(req, origin) {
  const normalized =
    normalizeOrigin(origin);

  if (!normalized) {
    return false;
  }

  try {
    const originUrl =
      new URL(normalized);

    return (
      originUrl.host.toLowerCase() ===
      String(
        req.get("host") || ""
      ).toLowerCase()
    );
  } catch (_) {
    return false;
  }
}

function assertAllowedWriteOrigin(
  req,
  res,
  next
) {
  const safeMethod =
    req.method === "GET" ||
    req.method === "HEAD" ||
    req.method === "OPTIONS";

  if (safeMethod) {
    return next();
  }

  const origin =
    String(
      req.get("origin") || ""
    ).trim();

  // Requests same-origin desde la PWA pueden llegar sin Origin
  // en algunos contextos. En cambio, fetch/XHR cross-site desde
  // un navegador sí incluye Origin y queda bloqueado abajo.
  if (!origin) {
    return next();
  }

  const normalized =
    normalizeOrigin(origin);

  if (
    sameHostOrigin(req, origin) ||
    EXTRA_ALLOWED_ORIGINS.has(
      normalized
    )
  ) {
    return next();
  }

  const error =
    new Error(
      "Origen no permitido."
    );

  error.status = 403;

  return next(error);
}

function requestRateKey(req) {
  return `ip:${String(
    req.ip || "unknown"
  )}`;
}

function targetUserRateKey(req) {
  const userId =
    String(
      req.body?.userId ||
      req.params?.userId ||
      ""
    ).trim();

  return userId
    ? `user:${userId}`
    : requestRateKey(req);
}

function createRateLimiter({
  namespace,
  windowMs,
  max,
  keyFn = requestRateKey,
  message = "Demasiadas solicitudes. Esperá un momento e intentá nuevamente."
}) {
  const fallbackBuckets = new Map();
  return async (req, res, next) => {
    try {
      const now = Date.now();
      const key = String(keyFn(req) || requestRateKey(req));
      let decision;
      if (pool) {
        decision = await consumeSharedRateLimitV115(pool, {
          namespace, key, windowMs, max, now
        });
      } else {
        let bucket = fallbackBuckets.get(key);
        if (!bucket || now >= bucket.resetAt) {
          bucket = { count: 0, resetAt: now + windowMs };
          fallbackBuckets.set(key, bucket);
        }
        bucket.count += 1;
        decision = {
          allowed: bucket.count <= max,
          remaining: Math.max(max - bucket.count, 0),
          retryAfter: Math.max(Math.ceil((bucket.resetAt - now) / 1000), 1)
        };
      }
      res.set("X-RateLimit-Limit", String(max));
      res.set("X-RateLimit-Remaining", String(decision.remaining));
      if (!decision.allowed) {
        res.set("Retry-After", String(decision.retryAfter));
        return res.status(429).json({
          ok: false, error: message, retryAfter: decision.retryAfter
        });
      }
      return next();
    } catch (error) {
      return next(error);
    }
  };
}

const apiWriteLimiter =
  createRateLimiter({
    namespace: "api-write",
    windowMs: 60 * 1000,
    max: 120
  });

const pushLimiter =
  createRateLimiter({
    namespace: "push",
    windowMs: 10 * 60 * 1000,
    max: 30,
    message:
      "Demasiadas operaciones de notificaciones. Esperá unos minutos."
  });

const pushTestLimiter =
  createRateLimiter({
    namespace: "push-test",
    windowMs: 60 * 60 * 1000,
    max: 5,
    keyFn: targetUserRateKey,
    message:
      "Alcanzaste el límite de pruebas de notificaciones por ahora."
  });

const adminLimiter =
  createRateLimiter({
    namespace: "admin",
    windowMs: 10 * 60 * 1000,
    max: 10,
    keyFn: req =>
      `admin:${String(
        req.ip || "unknown"
      )}`,
    message:
      "Demasiados intentos administrativos."
  });

// V119b: margen operativo para el cron de un minuto.
// La autenticación por CRON_SECRET sigue siendo obligatoria.
const cronLimiter =
  createRateLimiter({
    namespace: "cron",
    windowMs: 10 * 60 * 1000,
    max: 30,
    keyFn: req =>
      `cron:${String(
        req.ip || "unknown"
      )}`,
    message:
      "Demasiadas ejecuciones del cron."
  });

// Gatekeepers de Identidad Piloto V0 (deben responder 404 antes de Origin check si están desactivados)
app.use(
  "/api/pilot",
  (req, res, next) => {
    if (!PILOT_ENABLED) {
      return res.status(404).json({ ok: false, error: "Ruta no disponible." });
    }
    next();
  }
);

app.use(
  "/api/pilot-admin",
  (req, res, next) => {
    if (!PILOT_ADMIN_ROUTES_ENABLED) {
      return res.status(404).json({ ok: false, error: "Ruta no disponible." });
    }
    next();
  }
);

app.use(
  "/api/iris-ai",
  (req, res, next) => {
    if (!IRIS_AI_USER_ROUTE_ENABLED) {
      return res.status(404).json({
        ok: false,
        error: "Ruta no disponible."
      });
    }
    next();
  }
);

app.use(
  "/api",
  assertAllowedWriteOrigin
);

app.use("/api/dream-pexels", require("./dream-pexels-v1").createPexelsRoutes(
  express, createRateLimiter({namespace:"dream-pexels-v1",windowMs:60000,max:60})
));

// Inicialización condicional de Identidad Piloto V0
let pilotRoutes = null;
if (PILOT_ENABLED || PILOT_ADMIN_ROUTES_ENABLED) {
  try {
    const pilotCrypto = createPilotCryptoV0({
      invitationHmacKey: PILOT_INVITATION_HMAC_KEY,
      tokenHmacKey: PILOT_TOKEN_HMAC_KEY
    });

    const pilotStore = createPilotIdentityStoreV0({
      pool,
      crypto: pilotCrypto,
      logError: console.error,
      generateUserId: () => crypto.randomUUID(),
      normalizeProfile
    });

    pilotRoutes = createPilotIdentityRoutesV0({
      express,
      store: pilotStore,
      nodeCrypto: crypto,
      pool,
      consumeSharedRateLimit: consumeSharedRateLimitV115,
      pilotEnabled: PILOT_ENABLED,
      pilotAdminRoutesEnabled: PILOT_ADMIN_ROUTES_ENABLED,
      pilotAdminToken: PILOT_ADMIN_TOKEN,
      pilotAdminKeyId: PILOT_ADMIN_KEY_ID,
      logError: console.error
    });
  } catch (error) {
    console.error("Error al inicializar la Identidad Piloto V0:", error.message);
    throw error;
  }
}

if (pilotRoutes) {
  app.use(pilotRoutes);
}

// NU APP · LEGACY SCHEDULER CONTROL V1
// Con el scheduler apagado, el cron autenticado finaliza antes del
// rate limiter de escrituras respaldado por PostgreSQL.
// Con el scheduler habilitado, continúa por el flujo histórico.
app.post(
  "/api/cron/scheduler-run",
  async (req, res, next) => {
    if (LEGACY_SCHEDULER_ENABLED) {
      return next();
    }

    try {
      assertCronSecret(req);
      await journeyReminders.run();
      return res
        .status(204)
        .end();
    } catch (error) {
      return next(error);
    }
  }
);

app.use(
  "/api",
  (req, res, next) => {
    const isWrite =
      req.method === "POST" ||
      req.method === "PATCH" ||
      req.method === "PUT" ||
      req.method === "DELETE";

    if (!isWrite) {
      return next();
    }

    return apiWriteLimiter(
      req,
      res,
      next
    );
  }
);

const irisAiUserRouteV1 =
  createIrisAiUserRouteV1({
    runtime: irisAiServerRuntimeV1,
    env: process.env,
    logError: console.error
  });

app.post(
  "/api/iris-ai/question",
  irisAiUserRouteV1
);

app.use(
  "/api/push",
  pushLimiter
);

function assertDatabase() {
  if (!pool) {
    const error =
      new Error(
        "DATABASE_URL no configurado."
      );

    error.status = 503;

    throw error;
  }
}

function validTime(value) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(
    String(value || "")
  );
}

function normalizeProfile(input = {}) {
  const profile = {
    userId:
      String(input.userId || "").trim(),
    name:
      String(input.name || "").trim(),
    country:
      String(input.country || "").trim(),
    timezone:
      String(input.timezone || "").trim(),
    notificationTime:
      String(
        input.notificationTime ||
        "07:00"
      ).trim()
  };

  if (!profile.userId) {
    throw new Error(
      "Falta userId."
    );
  }

  if (!profile.name) {
    throw new Error(
      "Falta nombre."
    );
  }

  if (!profile.country) {
    throw new Error(
      "Falta país."
    );
  }

  if (
    !IANAZone.isValidZone(
      profile.timezone
    )
  ) {
    throw new Error(
      "Zona horaria inválida."
    );
  }

  if (
    !validTime(
      profile.notificationTime
    )
  ) {
    throw new Error(
      "Hora de notificación inválida."
    );
  }

  return profile;
}

function clampDay(value) {
  const day =
    Number(value || 1);

  return Math.min(
    Math.max(
      Number.isFinite(day)
        ? Math.trunc(day)
        : 1,
      1
    ),
    MAX_DAY
  );
}

function parseRoutineDay(value) {
  const day =
    Number(value);

  if (
    !Number.isInteger(day) ||
    day < 1 ||
    day > MAX_DAY
  ) {
    const error =
      new Error(
        `Día inválido. Debe ser un entero entre 1 y ${MAX_DAY}.`
      );

    error.status = 400;

    throw error;
  }

  return day;
}


function assertPushConfigured() {
  if (!pushConfigured) {
    const error =
      new Error(
        "Las notificaciones push todavía no están configuradas en el servidor."
      );

    error.status = 503;

    throw error;
  }
}


function assertCronSecret(req) {
  if (!CRON_SECRET) {
    const error = new Error("CRON_SECRET no configurado.");
    error.status = 503;
    throw error;
  }

  const provided = String(req.headers["x-cron-secret"] || "");
  const expectedDigest = crypto.createHash("sha256").update(CRON_SECRET).digest();
  const providedDigest = crypto.createHash("sha256").update(provided).digest();

  if (!provided || !crypto.timingSafeEqual(providedDigest, expectedDigest)) {
    const error = new Error("Secreto de cron inválido.");
    error.status = 401;
    throw error;
  }
}

function assertAdminTestRoutesEnabled() {
  if (!ADMIN_TEST_ROUTES_ENABLED) {
    const error =
      new Error(
        "Ruta no disponible."
      );

    error.status = 404;

    throw error;
  }
}

function assertDemoRoutesEnabled() {
  if (!DEMO_ROUTES_ENABLED) {
    const error =
      new Error(
        "Ruta no disponible."
      );

    error.status = 404;

    throw error;
  }
}

function assertAdminTestToken(req) {
  if (!ADMIN_TEST_TOKEN) {
    const error =
      new Error(
        "ADMIN_TEST_TOKEN no configurado."
      );

    error.status = 503;

    throw error;
  }

  const provided =
    String(
      req.headers[
        "x-admin-token"
      ] || ""
    );

  const expectedDigest =
    crypto
      .createHash("sha256")
      .update(ADMIN_TEST_TOKEN)
      .digest();

  const providedDigest =
    crypto
      .createHash("sha256")
      .update(provided)
      .digest();

  if (
    !provided ||
    !crypto.timingSafeEqual(
      providedDigest,
      expectedDigest
    )
  ) {
    const error =
      new Error(
        "Token de prueba inválido."
      );

    error.status = 401;

    throw error;
  }
}

function normalizePushSubscription(input) {
  if (
    !input ||
    typeof input !== "object" ||
    !input.endpoint ||
    !input.keys?.p256dh ||
    !input.keys?.auth
  ) {
    const error =
      new Error(
        "Suscripción push inválida."
      );

    error.status = 400;

    throw error;
  }

  return {
    endpoint:
      String(input.endpoint),
    expirationTime:
      input.expirationTime || null,
    keys: {
      p256dh:
        String(input.keys.p256dh),
      auth:
        String(input.keys.auth)
    }
  };
}

function normalizeClientCompletedAt(
  rawValue,
  { minAt = null, now = new Date() } = {}
) {
  const timestamp = Number(rawValue);
  const nowMs = now.getTime();
  const minMs = minAt ? new Date(minAt).getTime() : null;

  if (!Number.isFinite(timestamp) || timestamp <= 0) {
    return now;
  }

  const candidate = new Date(timestamp);
  const candidateMs = candidate.getTime();

  if (Number.isNaN(candidateMs) || candidateMs > nowMs) {
    return now;
  }

  if (Number.isFinite(minMs) && candidateMs < minMs) {
    return now;
  }

  return candidate;
}

function nextUnlockAt({
  openedAt,
  timezone,
  notificationTime
}) {
  const [hour, minute] =
    notificationTime
      .split(":")
      .map(Number);

  const openedLocal =
    DateTime
      .fromJSDate(
        new Date(openedAt),
        {
          zone: timezone
        }
      );

  const next =
    openedLocal
      .plus({
        days: 1
      })
      .startOf("day")
      .set({
        hour,
        minute,
        second: 0,
        millisecond: 0
      });

  return next
    .toUTC()
    .toJSDate();
}

async function initDatabase() {
  if (!pool) return;

  const schema =
    fs.readFileSync(
      path.join(
        __dirname,
        "schema.sql"
      ),
      "utf8"
    );

  const client = await pool.connect();
  const schemaLockV115 = 11520260811;

  try {
    await client.query(
      "SELECT pg_advisory_lock($1)",
      [schemaLockV115]
    );
    await client.query(schema);
  } finally {
    try {
      await client.query(
        "SELECT pg_advisory_unlock($1)",
        [schemaLockV115]
      );
    } finally {
      client.release();
    }
  }

  console.log(
    "Base de datos inicializada."
  );
}

async function withTransaction(fn) {
  assertDatabase();

  const client =
    await pool.connect();

  try {
    await client.query("BEGIN");

    const result =
      await fn(client);

    await client.query("COMMIT");

    return result;
  } catch (error) {
    await client.query("ROLLBACK");

    throw error;
  } finally {
    client.release();
  }
}

const journeyReminders = createJourneyRemindersV1({
  pool, withTransaction, DateTime, webpush,
  // El recorrido inicial conserva su comportamiento previo sin envíos push.
  isPushConfigured: () => false,
  classifyPushError: classifyPushErrorV111
});

app.post("/api/journey/progress", journeyReminders.handleProgress);

async function advanceIfEligible(
  client,
  userId
) {
  const userResult =
    await client.query(
      `
      SELECT
        user_row.*,
        EXISTS (
          SELECT 1
          FROM day_progress AS progress
          WHERE progress.user_id = user_row.id
            AND progress.cycle = user_row.cycle
            AND progress.day = user_row.current_day
            AND progress.completed_at IS NOT NULL
        ) AS current_day_completed,
        (
          user_row.next_unlock_at IS NOT NULL
          AND user_row.next_unlock_at <= NOW()
        ) AS unlock_due
      FROM users AS user_row
      WHERE user_row.id = $1
      FOR UPDATE OF user_row
      `,
      [userId]
    );

  if (!userResult.rowCount) {
    const error =
      new Error(
        "Usuario no encontrado."
      );

    error.status = 404;

    throw error;
  }

  const user =
    userResult.rows[0];

  if (
    user.current_day < MAX_DAY &&
    user.current_day_completed === true &&
    user.unlock_due === true
  ) {
    const nextDay =
      Number(user.current_day) + 1;

    await client.query(
      `
      UPDATE users
      SET
        current_day = $2,
        next_unlock_at = NULL,
        updated_at = NOW(),
        last_seen_at = NOW()
      WHERE id = $1
      `,
      [
        userId,
        nextDay
      ]
    );

    if (PUSH_NOTIFICATIONS_ENABLED) {
      await client.query(
        `
        INSERT INTO notification_jobs (
          user_id,
          cycle,
          day,
          kind,
          status
        )
        VALUES (
          $1,
          $2,
          $3,
          'day_available',
          'pending'
        )
        ON CONFLICT (
          user_id,
          cycle,
          day,
          kind
        )
        DO NOTHING
        `,
        [
          userId,
          user.cycle,
          nextDay
        ]
      );
    }

    return {
      advanced: true,
      day: nextDay,
      cycle:
        Number(user.cycle)
    };
  }

  await client.query(
    `
    UPDATE users
    SET last_seen_at = NOW()
    WHERE id = $1
    `,
    [userId]
  );

  return {
    advanced: false,
    day:
      Number(user.current_day),
    cycle:
      Number(user.cycle)
  };
}

async function getState(
  client,
  userId
) {
  const userResult =
    await client.query(
      `
      SELECT *
      FROM users
      WHERE id = $1
      `,
      [userId]
    );

  if (!userResult.rowCount) {
    const error =
      new Error(
        "Usuario no encontrado."
      );

    error.status = 404;

    throw error;
  }

  const user =
    userResult.rows[0];

  const progressResult =
    await client.query(
      `
      SELECT
        day,
        opened_at,
        completed_at
      FROM day_progress
      WHERE
        user_id = $1
        AND cycle = $2
      ORDER BY day ASC
      `,
      [
        userId,
        user.cycle
      ]
    );

  const openedDays = {};
  const completedDays = [];

  for (
    const row of progressResult.rows
  ) {
    if (row.opened_at) {
      openedDays[row.day] =
        new Date(
          row.opened_at
        ).getTime();
    }

    if (row.completed_at) {
      completedDays.push(
        row.day
      );
    }
  }

  return {
    userId: user.id,
    currentDay:
      Number(user.current_day),
    cycle:
      Number(user.cycle),
    nextUnlockAt:
      user.next_unlock_at
        ? new Date(
            user.next_unlock_at
          ).getTime()
        : null,
    openedDays,
    completedDays,
    profile: {
      name: user.name,
      country: user.country,
      timezone: user.timezone,
      notificationTime:
        user.notification_time
    }
  };
}

async function recalculatePendingUnlock(
  client,
  userId
) {
  const userResult =
    await client.query(
      `
      SELECT *
      FROM users
      WHERE id = $1
      FOR UPDATE
      `,
      [userId]
    );

  if (!userResult.rowCount) {
    return;
  }

  const user =
    userResult.rows[0];

  if (
    user.current_day >= MAX_DAY
  ) {
    await client.query(
      `
      UPDATE users
      SET next_unlock_at = NULL
      WHERE id = $1
      `,
      [userId]
    );

    return;
  }

  const progressResult =
    await client.query(
      `
      SELECT completed_at
      FROM day_progress
      WHERE
        user_id = $1
        AND cycle = $2
        AND day = $3
      `,
      [
        userId,
        user.cycle,
        user.current_day
      ]
    );

  const completedAt =
    progressResult.rows[0]
      ?.completed_at;

  if (!completedAt) {
    await client.query(
      `
      UPDATE users
      SET next_unlock_at = NULL
      WHERE id = $1
      `,
      [userId]
    );

    return;
  }

  const next =
    nextUnlockAt({
      openedAt: completedAt,
      timezone:
        user.timezone,
      notificationTime:
        user.notification_time
    });

  await client.query(
    `
    UPDATE users
    SET
      next_unlock_at = $2,
      updated_at = NOW()
    WHERE id = $1
    `,
    [
      userId,
      next
    ]
  );
}


// NU APP · NOTIFICACIONES ESCALABLES V109
// Lotes, concurrencia limitada, backoff, recuperación y liderazgo PostgreSQL.
const NOTIFICATION_BATCH_SIZE_V109 = Math.max(
  25,
  Math.min(Number(process.env.NOTIFICATION_BATCH_SIZE || 250), 500)
);
const NOTIFICATION_CONCURRENCY_V109 = Math.max(
  1,
  Math.min(Number(process.env.NOTIFICATION_CONCURRENCY || 20), 50)
);
const NOTIFICATION_MAX_PER_CYCLE_V109 = Math.max(
  NOTIFICATION_BATCH_SIZE_V109,
  Math.min(Number(process.env.NOTIFICATION_MAX_PER_CYCLE || 1000), 5000)
);
const NOTIFICATION_CYCLE_BUDGET_MS_V109 = Math.max(
  5000,
  Math.min(Number(process.env.NOTIFICATION_CYCLE_BUDGET_MS || 25000), 55000)
);
const NOTIFICATION_RETRY_BASE_MS_V109 = Math.max(
  30000,
  Number(process.env.NOTIFICATION_RETRY_BASE_MS || 60000)
);
const NOTIFICATION_PROCESSING_STALE_MS_V109 = Math.max(
  60000,
  Number(process.env.NOTIFICATION_PROCESSING_STALE_MS || 300000)
);
const NOTIFICATION_UNLOCK_LIMIT_V109 = Math.max(
  200,
  Math.min(Number(process.env.NOTIFICATION_UNLOCK_LIMIT || 1000), 5000)
);
const NOTIFICATION_UNLOCK_CONCURRENCY_V109 = Math.max(
  1,
  Math.min(Number(process.env.NOTIFICATION_UNLOCK_CONCURRENCY || 10), 20)
);
const SCHEDULER_ADVISORY_LOCK_V109 = 109030;

// V111 conserva los límites globales de V109 y agrega un ledger por
// suscripción. El máximo se aplica por dispositivo, no por usuario.
const NOTIFICATION_DELIVERY_MAX_ATTEMPTS_V111 = Math.max(
  1,
  // Los jobs padre V109 se reclaman hasta cinco veces. Mantener el mismo
  // techo evita dejar una entrega retryable sin un job capaz de retomarla.
  Math.min(Number(process.env.NOTIFICATION_DELIVERY_MAX_ATTEMPTS || 5), 5)
);
const NOTIFICATION_DELIVERY_STALE_MS_V111 = Math.max(
  60000,
  Number(
    process.env.NOTIFICATION_DELIVERY_STALE_MS ||
    NOTIFICATION_PROCESSING_STALE_MS_V109
  )
);

let schedulerRunning = false;

async function mapWithConcurrencyV109(items, concurrency, worker) {
  const results = new Array(items.length);
  let cursor = 0;

  async function runWorker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index], index);
    }
  }

  await Promise.all(
    Array.from(
      { length: Math.min(concurrency, Math.max(items.length, 1)) },
      runWorker
    )
  );
  return results;
}

async function sendPushToUser(
  userId,
  payload
) {
  assertDatabase();
  assertPushConfigured();

  const result = await pool.query(
    `SELECT id, subscription
     FROM push_subscriptions
     WHERE user_id = $1
     ORDER BY updated_at DESC`,
    [userId]
  );

  let sent = 0;
  let removed = 0;
  let retryableErrors = 0;
  let permanentErrors = 0;
  const errors = [];

  for (const row of result.rows) {
    try {
      await webpush.sendNotification(
        row.subscription,
        JSON.stringify(payload)
      );
      sent += 1;
    } catch (error) {
      const statusCode = Number(error.statusCode || 0);
      if (statusCode === 404 || statusCode === 410) {
        await pool.query(
          `DELETE FROM push_subscriptions WHERE id = $1`,
          [row.id]
        );
        removed += 1;
      } else {
        errors.push(error.message || String(error));
        if (
          !statusCode ||
          statusCode === 408 ||
          statusCode === 429 ||
          statusCode >= 500
        ) {
          retryableErrors += 1;
        } else {
          permanentErrors += 1;
        }
      }
    }
  }

  return {
    sent,
    removed,
    errors,
    retryableErrors,
    permanentErrors,
    subscriptions: result.rowCount
  };
}

async function enqueueDueUnlocksV109(deadline) {
  assertDatabase();
  const dueResult = await pool.query(
    `SELECT id
     FROM users
     WHERE current_day < $1
       AND next_unlock_at IS NOT NULL
       AND next_unlock_at <= NOW()
     ORDER BY next_unlock_at ASC
     LIMIT $2`,
    [MAX_DAY, NOTIFICATION_UNLOCK_LIMIT_V109]
  );

  const results = await mapWithConcurrencyV109(
    dueResult.rows,
    NOTIFICATION_UNLOCK_CONCURRENCY_V109,
    async row => {
      if (Date.now() >= deadline) return false;
      const result = await withTransaction(client =>
        advanceIfEligible(client, row.id)
      );
      return Boolean(result.advanced);
    }
  );

  return results.filter(Boolean).length;
}

async function recoverStaleNotificationJobsV109() {
  const staleSeconds = Math.ceil(
    NOTIFICATION_PROCESSING_STALE_MS_V109 / 1000
  );
  const queries = [
    `UPDATE notification_jobs
     SET status = 'failed',
         last_error = 'Trabajo recuperado después de una interrupción.',
         updated_at = NOW() - make_interval(secs => $1)
     WHERE status = 'processing'
       AND updated_at <= NOW() - make_interval(secs => $1)`,
    `UPDATE routine_notification_jobs
     SET status = 'failed',
         last_error = 'Trabajo recuperado después de una interrupción.',
         updated_at = NOW() - make_interval(secs => $1)
     WHERE status = 'processing'
       AND updated_at <= NOW() - make_interval(secs => $1)`
  ];
  const results = [];
  for (const query of queries) {
    results.push(await pool.query(query, [staleSeconds]));
  }
  return results.reduce((sum, result) => sum + result.rowCount, 0);
}

async function claimUnifiedRoutineNotificationBatchV109(limit) {
  return withTransaction(async client => {
    const retryBase = NOTIFICATION_RETRY_BASE_MS_V109;
    const candidates = await client.query(
      `SELECT user_id, MIN(due_at) AS due_at
       FROM (
         SELECT user_id, created_at AS due_at
         FROM notification_jobs
         WHERE attempts < 5
           AND (
             status = 'pending'
             OR (
               status = 'failed'
               AND updated_at <= NOW() -
                 (POWER(2, GREATEST(attempts - 1, 0)) * $2 * INTERVAL '1 millisecond')
             )
           )
         UNION ALL
         SELECT user_id, scheduled_for AS due_at
         FROM routine_notification_jobs
         WHERE attempts < 5
           AND scheduled_for <= NOW()
           AND (
             status = 'pending'
             OR (
               status = 'failed'
               AND updated_at <= NOW() -
                 (POWER(2, GREATEST(attempts - 1, 0)) * $2 * INTERVAL '1 millisecond')
             )
           )
       ) due
       GROUP BY user_id
       ORDER BY MIN(due_at)
       LIMIT $1`,
      [limit, retryBase]
    );

    const userIds = candidates.rows.map(row => row.user_id);
    if (!userIds.length) return [];

    const collagen = await client.query(
      `SELECT id, user_id, cycle, day
       FROM notification_jobs
       WHERE user_id = ANY($1::text[])
         AND attempts < 5
         AND (
           status = 'pending'
           OR (
             status = 'failed'
             AND updated_at <= NOW() -
               (POWER(2, GREATEST(attempts - 1, 0)) * $2 * INTERVAL '1 millisecond')
           )
         )
       ORDER BY created_at
       FOR UPDATE SKIP LOCKED`,
      [userIds, retryBase]
    );

    const products = await client.query(
      `SELECT id, user_id, routine_id, cycle, day
       FROM routine_notification_jobs
       WHERE user_id = ANY($1::text[])
         AND attempts < 5
         AND scheduled_for <= NOW()
         AND (
           status = 'pending'
           OR (
             status = 'failed'
             AND updated_at <= NOW() -
               (POWER(2, GREATEST(attempts - 1, 0)) * $2 * INTERVAL '1 millisecond')
           )
         )
       ORDER BY scheduled_for, routine_id
       FOR UPDATE SKIP LOCKED`,
      [userIds, retryBase]
    );

    const collagenIds = collagen.rows.map(row => row.id);
    const productIds = products.rows.map(row => row.id);
    if (collagenIds.length) {
      await client.query(
        `UPDATE notification_jobs
         SET status = 'processing', attempts = attempts + 1, updated_at = NOW()
         WHERE id = ANY($1::bigint[])`,
        [collagenIds]
      );
    }
    if (productIds.length) {
      await client.query(
        `UPDATE routine_notification_jobs
         SET status = 'processing', attempts = attempts + 1, updated_at = NOW()
         WHERE id = ANY($1::bigint[])`,
        [productIds]
      );
    }

    const grouped = new Map(
      userIds.map(userId => [userId, { userId, collagen: [], products: [] }])
    );
    for (const row of collagen.rows) grouped.get(row.user_id)?.collagen.push(row);
    for (const row of products.rows) grouped.get(row.user_id)?.products.push(row);
    return [...grouped.values()].filter(
      batch => batch.collagen.length || batch.products.length
    );
  });
}

// NU APP · ENVÍO AGRUPADO DE RUTINAS V109
const ROUTINE_NOTIFICATION_NAMES_V101A = {
  "collagen-30": "Collagen+",
  ...Object.fromEntries(Object.entries(PRODUCT_ROUTINE_CONFIG).map(([id, config]) => [id, config.title]))
};

function buildUnifiedRoutinePayloadV101A(batch) {
  const entries = [
    ...batch.collagen.map(row => ({ routineId: "collagen-30", day: Number(row.day) })),
    ...batch.products.map(row => ({ routineId: row.routine_id, day: Number(row.day) }))
  ];
  const unique = [];
  const seen = new Set();
  for (const entry of entries) {
    const key = `${entry.routineId}:${entry.day}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(entry);
  }
  if (unique.length === 1) {
    const entry = unique[0];
    const name = ROUTINE_NOTIFICATION_NAMES_V101A[entry.routineId] || "tu rutina";
    return {
      title: `Nuevo contenido de ${name}`,
      kind: "routine",
      body: PRODUCT_ROUTINE_CONFIG[entry.routineId]?.category === "supplements"
        ? "Entrá y descubrí tus materiales de hoy."
        : "Entrá y descubrí tu acción de hoy.",
      url: "/#nu-notice=content",
      tag: `routine_daily_${batch.userId}`
    };
  }
  const routines = [...new Set(unique.map(entry =>
    ROUTINE_NOTIFICATION_NAMES_V101A[entry.routineId] || "Rutina"
  ))];
  return {
    title: "Tu contenido de hoy está listo",
    kind: "routine",
    body: `Continuá con ${routines.join(", ")}.`,
    url: "/#nu-notice=content",
    tag: `routine_daily_${batch.userId}`
  };
}

// NU APP · AVISOS SEMANALES DE FOCO V1
const FOCO_NOTIFICATION_TIMEZONE_V1 = "America/Argentina/Buenos_Aires";
const FOCO_YOUTUBE_URL_V1 = "https://www.youtube.com/@TuvidaenFoco";
const FOCO_SCHEDULER_ADVISORY_LOCK_V1 = 13720260828;

function getDueFocoEventsV1(
  now = DateTime.now().setZone(FOCO_NOTIFICATION_TIMEZONE_V1)
) {
  const localNow = now.setZone(FOCO_NOTIFICATION_TIMEZONE_V1);
  if (localNow.weekday !== 2) return [];

  const dateKey = localNow.toFormat("yyyy-LL-dd");
  return [
    {
      kind: "live",
      time: "18:55",
      title: "🔴 Foco en vivo comienza en 5 minutos",
      body: "Entrá a Tu Vida en Foco y miralo en vivo.",
      url: "/?focoEvent=live",
      tag: `foco_live_${dateKey}`,
      focoEvent: true,
      focoKind: "live"
    }
  ]
    .map(event => {
      const [hour, minute] = event.time.split(":").map(Number);
      const scheduledFor = localNow.startOf("day").set({
        hour,
        minute,
        second: 0,
        millisecond: 0
      });

      return {
        ...event,
        eventKey: `foco:${dateKey}:${event.kind}`,
        scheduledFor: scheduledFor.toUTC().toJSDate()
      };
    })
    .filter(event => {
      const scheduledMs = event.scheduledFor.getTime();
      const nowMs = localNow.toUTC().toJSDate().getTime();
      return scheduledMs <= nowMs && nowMs < scheduledMs + 5 * 60 * 1000;
    });
}

async function sendFocoPushV1(payload) {
  assertDatabase();
  assertPushConfigured();

  const result = await pool.query(
    `SELECT id, subscription
     FROM push_subscriptions
     ORDER BY updated_at DESC`
  );

  let sent = 0;
  let removed = 0;
  let failed = 0;

  for (const row of result.rows) {
    try {
      await webpush.sendNotification(row.subscription, JSON.stringify(payload));
      sent += 1;
    } catch (error) {
      const statusCode = Number(error.statusCode || 0);
      if (statusCode === 404 || statusCode === 410) {
        await pool.query("DELETE FROM push_subscriptions WHERE id = $1", [row.id]);
        removed += 1;
      } else {
        failed += 1;
      }
    }
  }

  return {
    sent,
    removed,
    failed,
    subscriptions: result.rowCount
  };
}

async function processFocoNotificationsV1() {
  const summary = { processed: 0, sent: 0, removed: 0, failed: 0 };
  if (!pool || !pushConfigured) return summary;

  const lockClient = await pool.connect();
  let locked = false;

  try {
    const lockResult = await lockClient.query(
      "SELECT pg_try_advisory_lock($1) AS locked",
      [FOCO_SCHEDULER_ADVISORY_LOCK_V1]
    );
    locked = Boolean(lockResult.rows[0]?.locked);
    if (!locked) return summary;

    const now = DateTime.now().toUTC();
    for (const event of getDueFocoEventsV1(now)) {
      const claimed = await withTransaction(async client => {
      await client.query(
        `INSERT INTO foco_notification_runs (
           event_key, kind, scheduled_for, status
         ) VALUES ($1, $2, $3, 'pending')
         ON CONFLICT (event_key) DO NOTHING`,
        [event.eventKey, event.kind, event.scheduledFor]
      );

      // Recupera una ejecución interrumpida, pero sólo dentro de la ventana
      // deliberada del evento para no enviar avisos cuando el vivo ya terminó.
      await client.query(
        `UPDATE foco_notification_runs
         SET status = 'failed',
             last_error = 'stale_processing_lease',
             updated_at = NOW()
         WHERE event_key = $1
           AND status = 'processing'
           AND updated_at < $2 - INTERVAL '90 seconds'`,
        [event.eventKey, now.toJSDate()]
      );

      const result = await client.query(
        `UPDATE foco_notification_runs
         SET status = 'processing',
             attempts = attempts + 1,
             updated_at = NOW()
         WHERE event_key = $1
           AND status IN ('pending', 'failed')
           AND scheduled_for <= $2
           AND scheduled_for > $2 - INTERVAL '5 minutes'
         RETURNING event_key`,
        [event.eventKey, now.toJSDate()]
      );

      return result.rowCount > 0;
      });

      if (!claimed) continue;

      try {
        const result = await sendFocoPushV1({
        title: event.title,
        body: event.body,
        url: event.url,
        tag: event.tag,
        focoEvent: event.focoEvent === true,
        focoKind: event.focoKind || event.kind
      });

        if (result.failed > 0) {
          await pool.query(
          `UPDATE foco_notification_runs
           SET status = 'failed',
               last_error = $2,
               updated_at = NOW()
           WHERE event_key = $1`,
          [event.eventKey, `retryable_push_failures:${result.failed}`]
        );
          summary.processed += 1;
          summary.sent += result.sent;
          summary.removed += result.removed;
          summary.failed += result.failed;
          continue;
        }

        await pool.query(
        `UPDATE foco_notification_runs
         SET status = 'sent',
             sent_at = NOW(),
             updated_at = NOW(),
             last_error = NULL
         WHERE event_key = $1`,
        [event.eventKey]
      );
        summary.processed += 1;
        summary.sent += result.sent;
        summary.removed += result.removed;
      } catch (error) {
        await pool.query(
        `UPDATE foco_notification_runs
         SET status = 'failed',
             last_error = $2,
             updated_at = NOW()
         WHERE event_key = $1`,
        [event.eventKey, error.message || String(error)]
      );
        summary.processed += 1;
        summary.failed += 1;
      }
    }

    return summary;
  } finally {
    if (locked) {
      try {
        await lockClient.query(
          "SELECT pg_advisory_unlock($1)",
          [FOCO_SCHEDULER_ADVISORY_LOCK_V1]
        );
      } catch (unlockError) {
        console.error("[foco-v1] error liberando lock:", unlockError);
      }
    }
    lockClient.release();
  }
}

// NU APP · ENTREGA POR DISPOSITIVO V111
async function prepareNotificationDeliveriesV111(batch, payload) {
  const logicalKey = logicalDeliveryKeyV111(batch);
  const identifiedPayload = attachDeliveryIdentityV111(payload, logicalKey);
  const sources = sourceReferencesV111(batch);

  return withTransaction(async client => {
    const insertedBatch = await client.query(
      `INSERT INTO notification_delivery_batches (
         logical_key, user_id, payload, status, updated_at
       ) VALUES ($1, $2, $3::jsonb, 'pending', NOW())
       ON CONFLICT (logical_key) DO NOTHING
       RETURNING payload`,
      [logicalKey, batch.userId, JSON.stringify(identifiedPayload)]
    );
    const isNewBatch = insertedBatch.rowCount > 0;
    let storedPayload = identifiedPayload;

    if (!isNewBatch) {
      const existingBatch = await client.query(
        `SELECT payload
         FROM notification_delivery_batches
         WHERE logical_key = $1`,
        [logicalKey]
      );
      storedPayload = existingBatch.rows[0].payload;
    }

    for (const source of sources) {
      await client.query(
        `INSERT INTO notification_delivery_sources (
           logical_key, source_table, source_id
         ) VALUES ($1, $2, $3)
         ON CONFLICT (source_table, source_id) DO NOTHING`,
        [logicalKey, source.sourceTable, source.sourceId]
      );
    }

    if (isNewBatch) {
      const subscriptions = await client.query(
        `SELECT id, endpoint, subscription
         FROM push_subscriptions
         WHERE user_id = $1
         ORDER BY id`,
        [batch.userId]
      );

      for (const row of subscriptions.rows) {
        await client.query(
          `INSERT INTO notification_deliveries (
             logical_key,
             subscription_id,
             endpoint_hash,
             subscription_snapshot,
             status,
             next_attempt_at,
             updated_at
           ) VALUES ($1, $2, $3, $4::jsonb, 'pending', NOW(), NOW())
           ON CONFLICT (logical_key, endpoint_hash) DO NOTHING`,
          [
            logicalKey,
            row.id,
            endpointHashV111(row.endpoint),
            JSON.stringify(row.subscription)
          ]
        );
      }
    }

    const deliveryCount = await client.query(
      `SELECT COUNT(*)::integer AS count
       FROM notification_deliveries
       WHERE logical_key = $1`,
      [logicalKey]
    );

    return {
      logicalKey,
      payload: storedPayload,
      subscriptions: deliveryCount.rows[0].count
    };
  });
}

async function claimNotificationDeliveriesV111(logicalKey) {
  return withTransaction(async client => {
    const claimed = await client.query(
      `WITH candidates AS (
         SELECT id
         FROM notification_deliveries
         WHERE logical_key = $1
           AND attempts < $2
           AND next_attempt_at <= NOW()
           AND status IN ('pending', 'retryable')
         ORDER BY id
         FOR UPDATE SKIP LOCKED
       )
       UPDATE notification_deliveries AS delivery
       SET status = 'processing',
           attempts = attempts + 1,
           processing_at = NOW(),
           updated_at = NOW()
       FROM candidates
       WHERE delivery.id = candidates.id
       RETURNING
         delivery.id,
         delivery.subscription_id,
         delivery.endpoint_hash,
         delivery.subscription_snapshot,
         delivery.attempts`,
      [logicalKey, NOTIFICATION_DELIVERY_MAX_ATTEMPTS_V111]
    );

    return claimed.rows;
  });
}

function safePushErrorV111(error) {
  const message = String(error?.message || error || "Error Web Push.");
  return message.slice(0, 500);
}

async function markNotificationDeliveryV111(
  delivery,
  status,
  lastError = null,
  nextAttemptAt = null,
  preserveAttempt = false
) {
  await pool.query(
    `UPDATE notification_deliveries
     SET status = $2,
         last_error = $3,
         next_attempt_at = COALESCE($4, next_attempt_at),
         attempts = CASE
           WHEN $5 THEN GREATEST(attempts - 1, 0)
           ELSE attempts
         END,
         processing_at = NULL,
         sent_at = CASE WHEN $2 = 'sent' THEN NOW() ELSE sent_at END,
         updated_at = NOW()
     WHERE id = $1`,
    [delivery.id, status, lastError, nextAttemptAt, preserveAttempt]
  );
}

async function sendNotificationDeliveryV111(delivery, payload) {
  const activeSubscription = delivery.subscription_id
    ? await pool.query(
        `SELECT 1
         FROM push_subscriptions
         WHERE id = $1
           AND subscription = $2::jsonb`,
        [delivery.subscription_id, JSON.stringify(delivery.subscription_snapshot)]
      )
    : { rowCount: 0 };

  if (!activeSubscription.rowCount) {
    await markNotificationDeliveryV111(
      delivery,
      "permanent",
      "La suscripción fue retirada o actualizada."
    );
    return "inactive";
  }

  try {
    await webpush.sendNotification(
      delivery.subscription_snapshot,
      JSON.stringify(payload)
    );
    await markNotificationDeliveryV111(delivery, "sent");
    return "sent";
  } catch (error) {
    const classification = classifyPushErrorV111(error);
    const reason = safePushErrorV111(error);

    if (classification.kind === "configuration") {
      const retryAt = new Date(
        Date.now() + NOTIFICATION_RETRY_BASE_MS_V109
      );
      await markNotificationDeliveryV111(
        delivery,
        "retryable",
        reason,
        retryAt,
        true
      );
      return "configuration";
    }

    if (classification.kind === "expired") {
      if (delivery.subscription_id) {
        await pool.query(
          `DELETE FROM push_subscriptions
           WHERE id = $1
             AND subscription = $2::jsonb`,
          [delivery.subscription_id, JSON.stringify(delivery.subscription_snapshot)]
        );
      }
      await markNotificationDeliveryV111(delivery, "permanent", reason);
      return "removed";
    }

    if (
      classification.kind === "retryable" &&
      delivery.attempts < NOTIFICATION_DELIVERY_MAX_ATTEMPTS_V111
    ) {
      const retryAt = new Date(
        Date.now() +
        retryDelayMsV111(
          delivery.attempts,
          NOTIFICATION_RETRY_BASE_MS_V109
        )
      );
      await markNotificationDeliveryV111(
        delivery,
        "retryable",
        reason,
        retryAt
      );
      return "retryable";
    }

    await markNotificationDeliveryV111(delivery, "permanent", reason);
    return "permanent";
  }
}

async function summarizeNotificationBatchV111(logicalKey) {
  const result = await pool.query(
    `SELECT status
     FROM notification_deliveries
     WHERE logical_key = $1`,
    [logicalKey]
  );
  return summarizeDeliveryRowsV111(result.rows);
}

async function updateDeliveryBatchStatusV111(logicalKey, summary) {
  const status = summary.open > 0
    ? "pending"
    : summary.sent > 0
      ? "sent"
      : "failed";
  const detail = summary.permanent > 0
    ? `${summary.permanent} entrega(s) permanente(s).`
    : null;

  await pool.query(
    `UPDATE notification_delivery_batches
     SET status = $2,
         last_error = $3,
         sent_at = CASE WHEN $2 = 'sent' THEN NOW() ELSE sent_at END,
         updated_at = NOW()
     WHERE logical_key = $1`,
    [logicalKey, status, detail]
  );
}

async function recoverStaleNotificationDeliveriesV111() {
  const staleSeconds = Math.ceil(
    NOTIFICATION_DELIVERY_STALE_MS_V111 / 1000
  );
  const result = await pool.query(
    `UPDATE notification_deliveries
     SET status = CASE
           WHEN attempts < $2 THEN 'retryable'
           ELSE 'permanent'
         END,
         last_error = 'Entrega recuperada después de una interrupción.',
         processing_at = NULL,
         next_attempt_at = NOW(),
         updated_at = NOW()
     WHERE status = 'processing'
       AND processing_at <= NOW() - make_interval(secs => $1)`,
    [staleSeconds, NOTIFICATION_DELIVERY_MAX_ATTEMPTS_V111]
  );
  return result.rowCount;
}

async function markUnifiedRoutineNotificationsV109(
  batch,
  status,
  lastError = null,
  permanent = false,
  preserveAttempt = false
) {
  const collagenIds = batch.collagen.map(row => row.id);
  const productIds = batch.products.map(row => row.id);
  const query = table =>
    `UPDATE ${table}
     SET status = $2,
         last_error = $3,
         attempts = CASE
           WHEN $4 THEN 5
           WHEN $5 THEN GREATEST(attempts - 1, 0)
           ELSE attempts
         END,
         updated_at = NOW(),
         sent_at = CASE WHEN $2 = 'sent' THEN NOW() ELSE sent_at END
     WHERE id = ANY($1::bigint[])`;
  if (collagenIds.length) {
    await pool.query(
      query("notification_jobs"),
      [collagenIds, status, lastError, permanent, preserveAttempt]
    );
  }
  if (productIds.length) {
    await pool.query(
      query("routine_notification_jobs"),
      [productIds, status, lastError, permanent, preserveAttempt]
    );
  }
}

async function partitionUnifiedBatchV111(batch) {
  const collagenIds = batch.collagen.map(row => row.id);
  const productIds = batch.products.map(row => row.id);
  const existing = await pool.query(
    `SELECT source_table, source_id, logical_key
     FROM notification_delivery_sources
     WHERE (
       source_table = 'notification_jobs'
       AND source_id = ANY($1::bigint[])
     ) OR (
       source_table = 'routine_notification_jobs'
       AND source_id = ANY($2::bigint[])
     )`,
    [collagenIds, productIds]
  );
  const bySource = new Map(
    existing.rows.map(row => [
      `${row.source_table}:${row.source_id}`,
      row.logical_key
    ])
  );
  const groups = new Map();

  function add(groupKey, type, row) {
    if (!groups.has(groupKey)) {
      groups.set(groupKey, {
        userId: batch.userId,
        collagen: [],
        products: []
      });
    }
    groups.get(groupKey)[type].push(row);
  }

  for (const row of batch.collagen) {
    add(
      bySource.get(`notification_jobs:${row.id}`) || "unassigned",
      "collagen",
      row
    );
  }
  for (const row of batch.products) {
    add(
      bySource.get(`routine_notification_jobs:${row.id}`) || "unassigned",
      "products",
      row
    );
  }
  return [...groups.values()];
}

async function processDeliveryGroupV111(batch) {
  try {
    const prepared = await prepareNotificationDeliveriesV111(
      batch,
      buildUnifiedRoutinePayloadV101A(batch)
    );

    if (prepared.subscriptions === 0) {
      await updateDeliveryBatchStatusV111(
        prepared.logicalKey,
        {
          open: 0,
          sent: 0,
          permanent: 0
        }
      );
      await markUnifiedRoutineNotificationsV109(
        batch,
        "failed",
        "El usuario no tiene dispositivos suscriptos.",
        true
      );
      return {
        outcome: "permanent_failed",
        deliveries: 0,
        sent: 0,
        retryable: 0,
        permanent: 0,
        removed: 0
      };
    }

    const claimed = await claimNotificationDeliveriesV111(
      prepared.logicalKey
    );
    const outcomes = [];

    // Los lotes de usuarios ya se procesan con concurrencia V109. Dentro
    // de cada usuario enviamos sus pocos dispositivos secuencialmente para
    // no multiplicar NOTIFICATION_CONCURRENCY por segunda vez.
    for (const delivery of claimed) {
      outcomes.push(
        await sendNotificationDeliveryV111(
          delivery,
          prepared.payload
        )
      );
    }

    const summary = await summarizeNotificationBatchV111(
      prepared.logicalKey
    );
    await updateDeliveryBatchStatusV111(prepared.logicalKey, summary);
    const cycleSent = outcomes.filter(
      value => value === "sent"
    ).length;
    const cycleRemoved = outcomes.filter(
      value => value === "removed"
    ).length;
    const cyclePermanent = outcomes.filter(
      value =>
        value === "permanent" ||
        value === "removed" ||
        value === "inactive"
    ).length;

    if (summary.open > 0) {
      await markUnifiedRoutineNotificationsV109(
        batch,
        "failed",
        `${summary.open} dispositivo(s) pendiente(s) de reintento.`,
        false,
        outcomes.includes("configuration")
      );
      return {
        outcome: "retryable_failed",
        deliveries: claimed.length,
        sent: cycleSent,
        retryable: summary.retryable,
        permanent: cyclePermanent,
        removed: cycleRemoved
      };
    }

    if (summary.sent > 0) {
      const partialReason = summary.permanent > 0
        ? `Envío parcial: ${summary.sent} enviada(s), ` +
          `${summary.permanent} permanente(s).`
        : null;
      await markUnifiedRoutineNotificationsV109(
        batch,
        "sent",
        partialReason
      );
      return {
        outcome: "sent",
        deliveries: claimed.length,
        sent: cycleSent,
        retryable: 0,
        permanent: cyclePermanent,
        removed: cycleRemoved
      };
    }

    await markUnifiedRoutineNotificationsV109(
      batch,
      "failed",
      "Ningún dispositivo pudo recibir la notificación.",
      true
    );
    return {
      outcome: "permanent_failed",
      deliveries: claimed.length,
      sent: 0,
      retryable: 0,
      permanent: cyclePermanent,
      removed: cycleRemoved
    };
  } catch (error) {
    await markUnifiedRoutineNotificationsV109(
      batch,
      "failed",
      error.message || String(error),
      false
    );
    return {
      outcome: "retryable_failed",
      deliveries: 0,
      sent: 0,
      retryable: 1,
      permanent: 0,
      removed: 0
    };
  }
}

async function processUnifiedBatchV111(batch) {
  try {
    const groups = await partitionUnifiedBatchV111(batch);
    const results = [];

    // Un trabajo que ya tiene ledger conserva su grupo original. Los trabajos
    // nuevos no se mezclan con un reintento anterior, evitando reenviar a los
    // dispositivos que ya habían recibido correctamente.
    for (const group of groups) {
      results.push(await processDeliveryGroupV111(group));
    }

    const aggregate = {
      outcome: results.some(row => row.outcome === "retryable_failed")
        ? "retryable_failed"
        : results.some(row => row.outcome === "sent")
          ? "sent"
          : "permanent_failed",
      deliveries: 0,
      sent: 0,
      retryable: 0,
      permanent: 0,
      removed: 0
    };

    for (const result of results) {
      aggregate.deliveries += result.deliveries;
      aggregate.sent += result.sent;
      aggregate.retryable += result.retryable;
      aggregate.permanent += result.permanent;
      aggregate.removed += result.removed;
    }
    return aggregate;
  } catch (error) {
    await markUnifiedRoutineNotificationsV109(
      batch,
      "failed",
      error.message || String(error),
      false
    );
    return {
      outcome: "retryable_failed",
      deliveries: 0,
      sent: 0,
      retryable: 1,
      permanent: 0,
      removed: 0
    };
  }
}

async function processUnifiedRoutineNotificationJobsV109(deadline) {
  const summary = {
    processed: 0,
    sent: 0,
    retryableFailed: 0,
    permanentFailed: 0,
    deliveries: 0,
    deviceSent: 0,
    deviceRetryable: 0,
    devicePermanent: 0,
    subscriptionsRemoved: 0
  };

  while (
    summary.processed < NOTIFICATION_MAX_PER_CYCLE_V109 &&
    Date.now() < deadline
  ) {
    const remaining = NOTIFICATION_MAX_PER_CYCLE_V109 - summary.processed;
    const batches = await claimUnifiedRoutineNotificationBatchV109(
      Math.min(NOTIFICATION_BATCH_SIZE_V109, remaining)
    );
    if (!batches.length) break;

    const outcomes = await mapWithConcurrencyV109(
      batches,
      NOTIFICATION_CONCURRENCY_V109,
      processUnifiedBatchV111
    );
    summary.processed += outcomes.length;
    for (const result of outcomes) {
      if (result.outcome === "sent") summary.sent += 1;
      if (result.outcome === "retryable_failed") summary.retryableFailed += 1;
      if (result.outcome === "permanent_failed") summary.permanentFailed += 1;
      summary.deliveries += result.deliveries;
      summary.deviceSent += result.sent;
      summary.deviceRetryable += result.retryable;
      summary.devicePermanent += result.permanent;
      summary.subscriptionsRemoved += result.removed;
    }
  }
  return summary;
}

async function runLeaderMaintenanceV116(deadline) {
  const lockClient = await pool.connect();
  let leader = false;

  try {
    const lockResult = await lockClient.query(
      `SELECT pg_try_advisory_lock($1) AS locked`,
      [SCHEDULER_ADVISORY_LOCK_V109]
    );
    leader = Boolean(lockResult.rows[0]?.locked);

    if (!leader) {
      return {
        leader: false,
        recovered: 0,
        recoveredDeliveries: 0,
        advanced: 0,
        productAdvanced: 0
      };
    }

    const recovered = await recoverStaleNotificationJobsV109();
    const recoveredDeliveries =
      await recoverStaleNotificationDeliveriesV111();
    const advanced = await enqueueDueUnlocksV109(deadline);
    const productAdvances = await advanceProductRoutinesIfEligible(lockClient);

    return {
      leader: true,
      recovered,
      recoveredDeliveries,
      advanced,
      productAdvanced: productAdvances.length
    };
  } finally {
    if (leader) {
      try {
        await lockClient.query(
          `SELECT pg_advisory_unlock($1)`,
          [SCHEDULER_ADVISORY_LOCK_V109]
        );
      } catch (unlockError) {
        console.error("[scheduler-v116] error liberando lock:", unlockError);
      }
    }
    lockClient.release();
  }
}

async function runSchedulerCycle() {
  if (!LEGACY_SCHEDULER_ENABLED) return;
  if (schedulerRunning || !pool) return;
  schedulerRunning = true;
  const startedAt = Date.now();

  try {
    const deadline = startedAt + NOTIFICATION_CYCLE_BUDGET_MS_V109;
    const emptyNotifications = {
      processed: 0,
      sent: 0,
      retryableFailed: 0,
      permanentFailed: 0,
      deliveries: 0,
      deviceSent: 0,
      deviceRetryable: 0,
      devicePermanent: 0,
      subscriptionsRemoved: 0
    };

    // Mantenimiento y entrega empiezan juntos. Así el worker líder no queda
    // rezagado mientras los demás reclaman todos los trabajos pendientes.
    const [maintenance, notifications, foco] = await Promise.all([
      runLeaderMaintenanceV116(deadline),
      false
        ? processUnifiedRoutineNotificationJobsV109(deadline)
        : Promise.resolve(emptyNotifications),
      pushConfigured && Date.now() < deadline
        ? processFocoNotificationsV1()
        : Promise.resolve({ processed: 0, sent: 0, removed: 0, failed: 0 })
    ]);

    if (
      maintenance.advanced > 0 ||
      maintenance.productAdvanced > 0 ||
      maintenance.recovered > 0 ||
      maintenance.recoveredDeliveries > 0 ||
      notifications.processed > 0 ||
      foco.processed > 0
    ) {
      console.log(
        `[scheduler-v116] worker=${process.pid} lider=${maintenance.leader ? 1 : 0} ` +
        `ms=${Date.now() - startedAt} ` +
        `desbloqueos=${maintenance.advanced} desbloqueos_producto=${maintenance.productAdvanced} ` +
        `recuperados=${maintenance.recovered} ` +
        `entregas_recuperadas=${maintenance.recoveredDeliveries} ` +
        `procesados=${notifications.processed} enviados=${notifications.sent} ` +
        `reintentables=${notifications.retryableFailed} ` +
        `permanentes=${notifications.permanentFailed} ` +
        `entregas=${notifications.deliveries} ` +
        `dispositivos_enviados=${notifications.deviceSent} ` +
        `dispositivos_reintentables=${notifications.deviceRetryable} ` +
        `dispositivos_permanentes=${notifications.devicePermanent} ` +
        `foco_procesados=${foco.processed} foco_enviados=${foco.sent} ` +
        `foco_fallidos=${foco.failed} ` +
        `suscripciones_eliminadas=${notifications.subscriptionsRemoved}`
      );
    }
  } catch (error) {
    console.error("[scheduler-v116] error:", error);
  } finally {
    schedulerRunning = false;
  }
}

const { createContentCalendar } = require("./content-calendar-v1");
const contentCalendar = createContentCalendar({
  pool, withTransaction, webpush, isPushConfigured: () => pushConfigured
});
app.post("/api/content-calendar/open", contentCalendar.open);
app.post("/api/content-calendar/notice-opened", contentCalendar.opened);
app.post("/api/cron/content-announcement", (req, res, next) => {
  try { assertCronSecret(req); contentCalendar.scheduleAnnouncement(req, res, next); }
  catch (error) { next(error); }
});

function startScheduler() {
  if (pool) {
    setTimeout(() => contentCalendar.run(), 3000);
    setInterval(() => contentCalendar.run(), SCHEDULER_INTERVAL_MS);
    if (!LEGACY_SCHEDULER_ENABLED) {
      setInterval(() => processFocoNotificationsV1().catch(console.error), SCHEDULER_INTERVAL_MS);
    }
  }
  // Los avisos de inicio también funcionan con el scheduler legacy apagado.
  // El cron autenticado puede despertar el proceso cuando la instancia duerme.
  if (pool && pushConfigured) {
    setTimeout(() => journeyReminders.run(), 3000);
    setInterval(() => journeyReminders.run(), SCHEDULER_INTERVAL_MS);
  }
  if (!LEGACY_SCHEDULER_ENABLED) {
    console.log(
      "Scheduler legacy desactivado por LEGACY_SCHEDULER_ENABLED=false."
    );
    return;
  }

  if (!pool) {
    console.warn(
      "Scheduler no iniciado: falta base de datos."
    );
    return;
  }

  if (!pushConfigured) {
    console.warn(
      "Push no configurado: los desbloqueos seguirán activos, pero los avisos no se enviarán hasta configurar Web Push."
    );
  }

  console.log(
    `Scheduler activo cada ${SCHEDULER_INTERVAL_MS} ms.`
  );

  setTimeout(
    runSchedulerCycle,
    3000
  );

  setInterval(
    runSchedulerCycle,
    SCHEDULER_INTERVAL_MS
  );
}

app.get(
  "/api/health",
  async (req, res, next) => {
    try {
      if (!pool) {
        return res.status(503).json({
          ok: false,
          database: false,
          error:
            "DATABASE_URL no configurado."
        });
      }

      await pool.query(
        "SELECT 1 AS ok"
      );

      res.json({
        ok: true,
        database: true,
        maxDay: MAX_DAY
      });
    } catch (error) {
      next(error);
    }
  }
);

app.post(
  "/api/bootstrap",
  async (req, res, next) => {
    try {
      const profile =
        normalizeProfile(
          req.body.profile
        );

      const localState =
        req.body.localState || {};

      const completedDays =
        Array.isArray(
          req.body.completedDays
        )
          ? req.body.completedDays
          : [];

      const completedAtByDay =
        req.body.completedAtByDay &&
        typeof req.body.completedAtByDay === "object"
          ? req.body.completedAtByDay
          : {};

      const state =
        await withTransaction(
          async client => {
            const existing =
              await client.query(
                `
                SELECT *
                FROM users
                WHERE id = $1
                FOR UPDATE
                `,
                [
                  profile.userId
                ]
              );

            const isNew =
              !existing.rowCount;

            if (isNew) {
              await client.query(
                `
                INSERT INTO users (
                  id,
                  name,
                  country,
                  timezone,
                  notification_time,
                  current_day
                )
                VALUES (
                  $1, $2, $3, $4, $5, $6
                )
                `,
                [
                  profile.userId,
                  profile.name,
                  profile.country,
                  profile.timezone,
                  profile.notificationTime,
                  clampDay(
                    localState.currentDay
                  )
                ]
              );

              const openedDays =
                localState.openedDays ||
                {};

              for (
                const [
                  dayKey,
                  timestamp
                ] of Object.entries(
                  openedDays
                )
              ) {
                const day =
                  clampDay(dayKey);

                const openedAt =
                  new Date(
                    Number(timestamp)
                  );

                if (
                  Number.isNaN(
                    openedAt.getTime()
                  )
                ) {
                  continue;
                }

                await client.query(
                  `
                  INSERT INTO day_progress (
                    user_id,
                    cycle,
                    day,
                    opened_at
                  )
                  VALUES (
                    $1, 1, $2, $3
                  )
                  ON CONFLICT (
                    user_id,
                    cycle,
                    day
                  )
                  DO UPDATE SET
                    opened_at =
                      COALESCE(
                        day_progress.opened_at,
                        EXCLUDED.opened_at
                      )
                  `,
                  [
                    profile.userId,
                    day,
                    openedAt
                  ]
                );
              }

            } else {
              // V13.1:
              // Para usuarios existentes, PostgreSQL es la fuente de verdad
              // del perfil. Un navegador/dispositivo NO debe sobrescribir
              // automáticamente timezone, país, nombre u hora preferida
              // durante el bootstrap.
              //
              // Los cambios intencionales de perfil siguen entrando por
              // PATCH /api/profile/:userId.
              await client.query(
                `
                UPDATE users
                SET
                  last_seen_at = NOW()
                WHERE id = $1
                `,
                [
                  profile.userId
                ]
              );
            }

            const canonicalUser = await client.query(
              `SELECT cycle, current_day, created_at
               FROM users
               WHERE id = $1
               FOR UPDATE`,
              [profile.userId]
            );

            const canonicalCycle =
              Number(canonicalUser.rows[0]?.cycle || 1);
            const canonicalCurrentDay =
              Number(canonicalUser.rows[0]?.current_day || 1);
            const canonicalUserCreatedAt =
              canonicalUser.rows[0]?.created_at || null;

            for (const rawDay of completedDays) {
              const day = parseRoutineDay(rawDay);
              if (day > canonicalCurrentDay) continue;
              if (!isNew && day !== canonicalCurrentDay) continue;

              const rawCompletedAt =
                completedAtByDay[String(day)];
              const completedAt =
                normalizeClientCompletedAt(
                  rawCompletedAt,
                  {
                    minAt: isNew
                      ? null
                      : canonicalUserCreatedAt
                  }
                );

              await client.query(
                `INSERT INTO day_progress (
                   user_id,
                   cycle,
                   day,
                   completed_at
                 )
                 VALUES ($1, $2, $3, $4)
                 ON CONFLICT (user_id, cycle, day)
                 DO UPDATE SET
                   completed_at = COALESCE(
                     day_progress.completed_at,
                     EXCLUDED.completed_at
                   )`,
                [
                  profile.userId,
                  canonicalCycle,
                  day,
                  completedAt
                ]
              );
            }

            await recalculatePendingUnlock(
              client,
              profile.userId
            );

            await advanceIfEligible(
              client,
              profile.userId
            );

            return getState(
              client,
              profile.userId
            );
          }
        );

      res.json({
        ok: true,
        state
      });
    } catch (error) {
      next(error);
    }
  }
);

app.get(
  "/api/state/:userId",
  async (req, res, next) => {
    try {
      const userId =
        String(
          req.params.userId ||
          ""
        ).trim();

      const state =
        await withTransaction(
          async client => {
            await advanceIfEligible(
              client,
              userId
            );

            return getState(
              client,
              userId
            );
          }
        );

      res.json({
        ok: true,
        state
      });
    } catch (error) {
      next(error);
    }
  }
);

app.patch(
  "/api/profile/:userId",
  async (req, res, next) => {
    try {
      const profile =
        normalizeProfile({
          userId:
            req.params.userId,
          ...req.body
        });

      const state =
        await withTransaction(
          async client => {
            const result =
              await client.query(
                `
                UPDATE users
                SET
                  name = $2,
                  country = $3,
                  timezone = $4,
                  notification_time = $5,
                  updated_at = NOW(),
                  last_seen_at = NOW()
                WHERE id = $1
                RETURNING id
                `,
                [
                  profile.userId,
                  profile.name,
                  profile.country,
                  profile.timezone,
                  profile.notificationTime
                ]
              );

            if (!result.rowCount) {
              const error =
                new Error(
                  "Usuario no encontrado."
                );

              error.status = 404;

              throw error;
            }

            await recalculatePendingUnlock(
              client,
              profile.userId
            );

            await advanceIfEligible(
              client,
              profile.userId
            );

            await recalculateProductRoutinePendingUnlocks(
              client,
              profile.userId
            );

            await advanceProductRoutinesIfEligible(
              client,
              profile.userId
            );

            return getState(
              client,
              profile.userId
            );
          }
        );

      res.json({
        ok: true,
        state
      });
    } catch (error) {
      next(error);
    }
  }
);

app.post(
  "/api/routine/open",
  async (req, res, next) => {
    try {
      const userId =
        String(
          req.body.userId ||
          ""
        ).trim();

      const requestedDay =
        parseRoutineDay(
          req.body.day
        );

      const state =
        await withTransaction(
          async client => {
            await advanceIfEligible(
              client,
              userId
            );

            const userResult =
              await client.query(
                `
                SELECT *
                FROM users
                WHERE id = $1
                FOR UPDATE
                `,
                [userId]
              );

            if (!userResult.rowCount) {
              const error =
                new Error(
                  "Usuario no encontrado."
                );

              error.status = 404;

              throw error;
            }

            const user =
              userResult.rows[0];

            if (
              requestedDay >
              user.current_day
            ) {
              const error =
                new Error(
                  "Ese día todavía no está disponible."
                );

              error.status = 409;

              throw error;
            }

            await client.query(
              `
              INSERT INTO day_progress (
                user_id,
                cycle,
                day,
                opened_at
              )
              VALUES (
                $1, $2, $3, NOW()
              )
              ON CONFLICT (
                user_id,
                cycle,
                day
              )
              DO UPDATE SET
                opened_at =
                  COALESCE(
                    day_progress.opened_at,
                    EXCLUDED.opened_at
                  )
              `,
              [
                userId,
                user.cycle,
                requestedDay
              ]
            );

            if (
              requestedDay ===
              user.current_day
            ) {
              await recalculatePendingUnlock(
                client,
                userId
              );
            }

            return getState(
              client,
              userId
            );
          }
        );

      res.json({
        ok: true,
        state
      });
    } catch (error) {
      next(error);
    }
  }
);

app.post(
  "/api/routine/complete",
  async (req, res, next) => {
    try {
      const userId =
        String(
          req.body.userId ||
          ""
        ).trim();

      const day =
        parseRoutineDay(
          req.body.day
        );

      const state =
        await withTransaction(
          async client => {
            // El backend decide primero si ya corresponde avanzar
            // el día actual antes de validar el completado.
            await advanceIfEligible(
              client,
              userId
            );

            const userResult =
              await client.query(
                `
                SELECT
                  cycle,
                  current_day
                FROM users
                WHERE id = $1
                FOR UPDATE
                `,
                [userId]
              );

            if (!userResult.rowCount) {
              const error =
                new Error(
                  "Usuario no encontrado."
                );

              error.status = 404;

              throw error;
            }

            const user =
              userResult.rows[0];

            if (
              day >
              Number(user.current_day)
            ) {
              const error =
                new Error(
                  "Ese día todavía no está disponible."
                );

              error.status = 409;

              throw error;
            }

            const cycle =
              user.cycle;

            await client.query(
              `
              INSERT INTO day_progress (
                user_id,
                cycle,
                day,
                completed_at
              )
              VALUES (
                $1, $2, $3, NOW()
              )
              ON CONFLICT (
                user_id,
                cycle,
                day
              )
              DO UPDATE SET
                completed_at =
                  COALESCE(
                    day_progress.completed_at,
                    EXCLUDED.completed_at
                  )
              `,
              [
                userId,
                cycle,
                day
              ]
            );

            await recalculatePendingUnlock(
              client,
              userId
            );

            return getState(
              client,
              userId
            );
          }
        );

      res.json({
        ok: true,
        state
      });
    } catch (error) {
      next(error);
    }
  }
);

app.post(
  "/api/routine/demo-advance",
  async (req, res, next) => {
    try {
      assertDemoRoutesEnabled();

      const userId =
        String(
          req.body.userId ||
          ""
        ).trim();

      const state =
        await withTransaction(
          async client => {
            const userResult =
              await client.query(
                `
                SELECT *
                FROM users
                WHERE id = $1
                FOR UPDATE
                `,
                [userId]
              );

            if (!userResult.rowCount) {
              const error =
                new Error(
                  "Usuario no encontrado."
                );

              error.status = 404;

              throw error;
            }

            const user =
              userResult.rows[0];

            if (
              user.current_day >=
              MAX_DAY
            ) {
              return getState(
                client,
                userId
              );
            }

            const progress =
              await client.query(
                `
                SELECT opened_at
                FROM day_progress
                WHERE
                  user_id = $1
                  AND cycle = $2
                  AND day = $3
                `,
                [
                  userId,
                  user.cycle,
                  user.current_day
                ]
              );

            if (
              !progress.rows[0]
                ?.opened_at
            ) {
              const error =
                new Error(
                  `Primero abrí el Día ${user.current_day}.`
                );

              error.status = 409;

              throw error;
            }

            await client.query(
              `
              UPDATE users
              SET
                current_day =
                  current_day + 1,
                next_unlock_at = NULL,
                updated_at = NOW()
              WHERE id = $1
              `,
              [userId]
            );

            return getState(
              client,
              userId
            );
          }
        );

      res.json({
        ok: true,
        state
      });
    } catch (error) {
      next(error);
    }
  }
);




// NU APP · SINCRONIZACIÓN MULTIRUTINA V98
const PRODUCT_ROUTINE_IDS_V98 = new Set(Object.keys(PRODUCT_ROUTINE_CONFIG));
const PRODUCT_ROUTINE_DURATION_SQL = `(CASE state.routine_id ${Object.entries(PRODUCT_ROUTINE_CONFIG)
  .map(([id, config]) => `WHEN '${id}' THEN ${config.totalDays}`).join(" ")} ELSE 10 END)`;

function parseProductRoutineIdV98(value) {
  const routineId = String(value || "").trim();
  if (!PRODUCT_ROUTINE_IDS_V98.has(routineId)) {
    const error = new Error("Rutina no válida.");
    error.status = 400;
    throw error;
  }
  return routineId;
}

function parseProductRoutineDayV98(value, routineId) {
  const day = Number(value);
  if (!Number.isInteger(day) || day < 1 || day > PRODUCT_ROUTINE_CONFIG[routineId].totalDays) {
    const error = new Error("Día de rutina no válido.");
    error.status = 400;
    throw error;
  }
  return day;
}

async function assertProductRoutineUserV98(client, userId) {
  const result = await client.query("SELECT id FROM users WHERE id = $1", [userId]);
  if (!result.rowCount) {
    const error = new Error("Usuario no encontrado.");
    error.status = 404;
    throw error;
  }
}

async function advanceProductRoutinesIfEligible(client, userId = null) {
  const params = [];
  let userFilter = "";

  if (userId) {
    params.push(userId);
    userFilter = "AND state.user_id = $1";
  }

  const result = await client.query(
    `WITH due AS (
       SELECT
         state.user_id,
         state.routine_id,
         state.current_day,
         state.next_unlock_at
       FROM product_routine_states AS state
       WHERE state.current_day < ${PRODUCT_ROUTINE_DURATION_SQL}
         AND state.next_unlock_at IS NOT NULL
         AND state.next_unlock_at <= NOW()
         AND EXISTS (
           SELECT 1
           FROM product_routine_day_progress AS progress
           WHERE progress.user_id = state.user_id
             AND progress.routine_id = state.routine_id
             AND progress.day = state.current_day
             AND progress.completed_at IS NOT NULL
         )
         ${userFilter}
       FOR UPDATE
     ),
     advanced AS (
       UPDATE product_routine_states AS state
       SET
         current_day = LEAST(state.current_day + 1, ${PRODUCT_ROUTINE_DURATION_SQL}),
         next_unlock_at = NULL,
         updated_at = NOW()
       FROM due
       WHERE state.user_id = due.user_id
         AND state.routine_id = due.routine_id
       RETURNING
         state.user_id,
         state.routine_id,
         state.current_day
     ),
     queued AS (
       INSERT INTO routine_notification_jobs (
         user_id,
         routine_id,
         cycle,
         day,
         kind,
         scheduled_for,
         status
       )
       SELECT
         advanced.user_id,
         advanced.routine_id,
         1,
         advanced.current_day,
         'day_available',
         due.next_unlock_at,
         'pending'
       FROM advanced
       JOIN due
         ON due.user_id = advanced.user_id
        AND due.routine_id = advanced.routine_id
       WHERE ${PUSH_NOTIFICATIONS_ENABLED ? "TRUE" : "FALSE"}
       ON CONFLICT (
         user_id,
         routine_id,
         cycle,
         day,
         kind
       )
       DO NOTHING
       RETURNING id
     )
     SELECT
       advanced.user_id,
       advanced.routine_id,
       advanced.current_day
     FROM advanced`,
    params
  );

  return result.rows;
}

async function recalculateProductRoutinePendingUnlock(
  client,
  userId,
  routineId
) {
  const stateResult = await client.query(
    `SELECT
       state.current_day,
       user_profile.timezone,
       user_profile.notification_time
     FROM product_routine_states AS state
     JOIN users AS user_profile
       ON user_profile.id = state.user_id
     WHERE state.user_id = $1
       AND state.routine_id = $2
     FOR UPDATE OF state`,
    [userId, routineId]
  );

  if (!stateResult.rowCount) return;

  const state = stateResult.rows[0];
  const currentDay = Number(state.current_day);

  if (currentDay >= PRODUCT_ROUTINE_CONFIG[routineId].totalDays) {
    await client.query(
      `UPDATE product_routine_states
       SET next_unlock_at = NULL, updated_at = NOW()
       WHERE user_id = $1 AND routine_id = $2`,
      [userId, routineId]
    );
    return;
  }

  const progressResult = await client.query(
    `SELECT completed_at
     FROM product_routine_day_progress
     WHERE user_id = $1
       AND routine_id = $2
       AND day = $3`,
    [userId, routineId, currentDay]
  );

  const completedAt = progressResult.rows[0]?.completed_at;

  if (!completedAt) {
    await client.query(
      `UPDATE product_routine_states
       SET next_unlock_at = NULL, updated_at = NOW()
       WHERE user_id = $1 AND routine_id = $2`,
      [userId, routineId]
    );
    return;
  }

  const next = nextUnlockAt({
    openedAt: completedAt,
    timezone: state.timezone,
    notificationTime: state.notification_time
  });

  await client.query(
    `UPDATE product_routine_states
     SET next_unlock_at = $3, updated_at = NOW()
     WHERE user_id = $1 AND routine_id = $2`,
    [userId, routineId, next]
  );
}

async function recalculateProductRoutinePendingUnlocks(client, userId) {
  for (const routineId of PRODUCT_ROUTINE_IDS_V98) {
    await recalculateProductRoutinePendingUnlock(
      client,
      userId,
      routineId
    );
  }
}

async function getProductRoutineStatesV98(client, userId) {
  await assertProductRoutineUserV98(client, userId);
  const states = await client.query(
    `SELECT routine_id, current_day, next_unlock_at
     FROM product_routine_states
     WHERE user_id = $1 ORDER BY routine_id`,
    [userId]
  );
  const progress = await client.query(
    `SELECT routine_id, day, opened_at, completed_at
     FROM product_routine_day_progress
     WHERE user_id = $1 ORDER BY routine_id, day`,
    [userId]
  );
  const routines = {};
  for (const id of PRODUCT_ROUTINE_IDS_V98) {
    routines[id] = {
      initialized: false,
      currentDay: 1,
      nextUnlockAt: null,
      openedDays: {},
      completedDays: []
    };
  }
  for (const row of states.rows) {
    if (routines[row.routine_id]) {
      routines[row.routine_id].initialized = true;
      routines[row.routine_id].currentDay = Number(row.current_day);
      routines[row.routine_id].nextUnlockAt = row.next_unlock_at
        ? new Date(row.next_unlock_at).getTime()
        : null;
    }
  }
  for (const row of progress.rows) {
    const routine = routines[row.routine_id];
    if (!routine) continue;
    if (row.opened_at) routine.openedDays[row.day] = new Date(row.opened_at).getTime();
    if (row.completed_at) routine.completedDays.push(Number(row.day));
  }
  return { userId, routines };
}

app.post("/api/product-routines/bootstrap", async (req, res, next) => {
  try {
    const userId = String(req.body.userId || "").trim();
    const localRoutines = req.body.routines && typeof req.body.routines === "object"
      ? req.body.routines : {};
    const state = await withTransaction(async client => {
      await assertProductRoutineUserV98(client, userId);

      const userCreatedAtResult = await client.query(
        `SELECT created_at FROM users WHERE id = $1`,
        [userId]
      );
      const userCreatedAt =
        userCreatedAtResult.rows[0]?.created_at || null;

      for (const routineId of PRODUCT_ROUTINE_IDS_V98) {
        const local = localRoutines[routineId] || {};
        const currentDay = parseProductRoutineDayV98(local.currentDay || 1, routineId);
        const completedAtByDay =
          local.completedAtByDay &&
          typeof local.completedAtByDay === "object"
            ? local.completedAtByDay
            : {};
        const existingState = await client.query(
          `SELECT current_day
           FROM product_routine_states
           WHERE user_id = $1 AND routine_id = $2
           FOR UPDATE`,
          [userId, routineId]
        );
        const isNewProductState = !existingState.rowCount;

        await client.query(
          `INSERT INTO product_routine_states (user_id, routine_id, current_day)
           VALUES ($1, $2, $3)
           ON CONFLICT (user_id, routine_id) DO UPDATE
           SET updated_at = NOW()`,
          [userId, routineId, currentDay]
        );
        for (const [rawDay, rawTimestamp] of Object.entries(local.openedDays || {})) {
          const day = parseProductRoutineDayV98(rawDay, routineId);
          const openedAt = new Date(Number(rawTimestamp));
          if (Number.isNaN(openedAt.getTime())) continue;
          await client.query(
            `INSERT INTO product_routine_day_progress
             (user_id, routine_id, day, opened_at)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (user_id, routine_id, day) DO UPDATE
             SET opened_at = COALESCE(product_routine_day_progress.opened_at, EXCLUDED.opened_at),
                 updated_at = NOW()`,
            [userId, routineId, day, openedAt]
          );
        }
        const canonicalState = await client.query(
          `SELECT current_day
           FROM product_routine_states
           WHERE user_id = $1 AND routine_id = $2
           FOR UPDATE`,
          [userId, routineId]
        );
        const canonicalCurrentDay =
          Number(canonicalState.rows[0]?.current_day || 1);

        for (const rawDay of Array.isArray(local.completedDays) ? local.completedDays : []) {
          const day = parseProductRoutineDayV98(rawDay, routineId);
          if (day > canonicalCurrentDay) continue;
          if (!isNewProductState && day !== canonicalCurrentDay) continue;

          const rawCompletedAt = completedAtByDay[String(day)];
          const completedAt = normalizeClientCompletedAt(
            rawCompletedAt,
            {
              minAt: isNewProductState
                ? null
                : userCreatedAt
            }
          );

          await client.query(
            `INSERT INTO product_routine_day_progress
             (user_id, routine_id, day, completed_at)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (user_id, routine_id, day) DO UPDATE
             SET completed_at = COALESCE(product_routine_day_progress.completed_at, EXCLUDED.completed_at),
                 updated_at = NOW()`,
            [userId, routineId, day, completedAt]
          );
        }

        await recalculateProductRoutinePendingUnlock(
          client,
          userId,
          routineId
        );
      }
      await advanceProductRoutinesIfEligible(client, userId);
      return getProductRoutineStatesV98(client, userId);
    });
    res.json({ ok: true, state });
  } catch (error) { next(error); }
});

app.get("/api/product-routines/state/:userId", async (req, res, next) => {
  try {
    const userId = String(req.params.userId || "").trim();
    const state = await withTransaction(async client => {
      await advanceProductRoutinesIfEligible(client, userId);
      return getProductRoutineStatesV98(client, userId);
    });
    res.json({ ok: true, state });
  } catch (error) { next(error); }
});

app.post("/api/product-routines/open", async (req, res, next) => {
  try {
    const userId = String(req.body.userId || "").trim();
    const routineId = parseProductRoutineIdV98(req.body.routineId);
    const day = parseProductRoutineDayV98(req.body.day, routineId);
    const state = await withTransaction(async client => {
      await assertProductRoutineUserV98(client, userId);
      await client.query(
        `INSERT INTO product_routine_states (user_id, routine_id, current_day)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id, routine_id) DO UPDATE
         SET updated_at = NOW()`,
        [userId, routineId, 1]
      );

      await advanceProductRoutinesIfEligible(client, userId);

      const routineStateResult = await client.query(
        `SELECT current_day
         FROM product_routine_states
         WHERE user_id = $1 AND routine_id = $2
         FOR UPDATE`,
        [userId, routineId]
      );
      const currentDay = Number(routineStateResult.rows[0]?.current_day || 1);
      if (day > currentDay) {
        const error = new Error("Ese día todavía no está disponible.");
        error.status = 409;
        throw error;
      }

      await client.query(
        `INSERT INTO product_routine_day_progress (user_id, routine_id, day, opened_at)
         VALUES ($1, $2, $3, NOW())
         ON CONFLICT (user_id, routine_id, day) DO UPDATE
         SET opened_at = COALESCE(product_routine_day_progress.opened_at, EXCLUDED.opened_at),
             updated_at = NOW()`,
        [userId, routineId, day]
      );
      return getProductRoutineStatesV98(client, userId);
    });
    res.json({ ok: true, state });
  } catch (error) { next(error); }
});

app.post("/api/product-routines/complete", async (req, res, next) => {
  try {
    const userId = String(req.body.userId || "").trim();
    const routineId = parseProductRoutineIdV98(req.body.routineId);
    const day = parseProductRoutineDayV98(req.body.day, routineId);
    const state = await withTransaction(async client => {
      await assertProductRoutineUserV98(client, userId);
      await client.query(
        `INSERT INTO product_routine_states (user_id, routine_id, current_day)
         VALUES ($1, $2, 1)
         ON CONFLICT (user_id, routine_id) DO NOTHING`,
        [userId, routineId]
      );

      await advanceProductRoutinesIfEligible(client, userId);

      const routineStateResult = await client.query(
        `SELECT current_day
         FROM product_routine_states
         WHERE user_id = $1 AND routine_id = $2
         FOR UPDATE`,
        [userId, routineId]
      );
      const currentDay = Number(routineStateResult.rows[0]?.current_day || 1);
      if (day > currentDay) {
        const error = new Error("Ese día todavía no está disponible.");
        error.status = 409;
        throw error;
      }

      await client.query(
        `INSERT INTO product_routine_day_progress (user_id, routine_id, day, completed_at)
         VALUES ($1, $2, $3, NOW())
         ON CONFLICT (user_id, routine_id, day) DO UPDATE
         SET completed_at = COALESCE(product_routine_day_progress.completed_at, EXCLUDED.completed_at),
             updated_at = NOW()`,
        [userId, routineId, day]
      );
      if (day === currentDay) {
        await recalculateProductRoutinePendingUnlock(
          client,
          userId,
          routineId
        );
      }
      return getProductRoutineStatesV98(client, userId);
    });
    res.json({ ok: true, state });
  } catch (error) { next(error); }
});

// Las segundas vueltas tienen su propio contador. La primera vuelta y sus
// completados permanecen en las tablas canónicas, sin sobrescribirse.
const LIBRARY_REPLAY_DAYS = Object.freeze({
  "collagen/es": 10,
  "lumispa-collagen/es": 7,
  "collagen/pt": 7,
  "collagen/it": 10,
  "lumispa/it": 10,
  "lumispa-boost/ar": 5
});
const replayDuration = id => id === "collagen-30" ? MAX_DAY
  : PRODUCT_ROUTINE_CONFIG[id]?.totalDays || LIBRARY_REPLAY_DAYS[id] || null;

app.get("/api/routine-replay/state/:userId", async (req, res, next) => {
  try {
    const userId = String(req.params.userId || "").trim();
    const states = await withTransaction(async client => {
      await assertProductRoutineUserV98(client, userId);
      const collagen = await client.query(
        `SELECT 1 FROM day_progress WHERE user_id = $1 AND day = $2
         AND completed_at IS NOT NULL LIMIT 1`, [userId, MAX_DAY]
      );
      const products = await client.query(
        `SELECT routine_id, day FROM product_routine_day_progress
         WHERE user_id = $1 AND completed_at IS NOT NULL`, [userId]
      );
      const eligible = new Set(Object.keys(LIBRARY_REPLAY_DAYS));
      if (collagen.rowCount) eligible.add("collagen-30");
      for (const row of products.rows) {
        if (Number(row.day) === PRODUCT_ROUTINE_CONFIG[row.routine_id]?.totalDays) {
          eligible.add(row.routine_id);
        }
      }
      for (const routineId of eligible) {
        await client.query(
          `INSERT INTO routine_replay_states (user_id, routine_id, cycle)
           VALUES ($1, $2, $3) ON CONFLICT (user_id, routine_id) DO NOTHING`,
          [userId, routineId, LIBRARY_REPLAY_DAYS[routineId] ? 1 : 2]
        );
      }
      const result = await client.query(
        `SELECT routine_id, cycle, current_day, completed_days
         FROM routine_replay_states WHERE user_id = $1`, [userId]
      );
      return Object.fromEntries(result.rows.filter(row => replayDuration(row.routine_id))
        .map(row => [row.routine_id, {
          cycle: Number(row.cycle), currentDay: Number(row.current_day),
          completedDays: row.completed_days
        }]));
    });
    res.set("Cache-Control", "no-store").json({ ok: true, userId, states });
  } catch (error) { next(error); }
});

app.post("/api/routine-replay/complete", async (req, res, next) => {
  try {
    const userId = String(req.body.userId || "").trim();
    const routineId = String(req.body.routineId || "").trim();
    const day = Number(req.body.day);
    const total = replayDuration(routineId);
    if (!total || !Number.isInteger(day) || day < 1 || day > total) {
      return res.status(400).json({ ok: false, error: "Día o rutina no válida." });
    }
    const state = await withTransaction(async client => {
      await assertProductRoutineUserV98(client, userId);
      const result = await client.query(
        `SELECT cycle, current_day, completed_days FROM routine_replay_states
         WHERE user_id = $1 AND routine_id = $2 FOR UPDATE`, [userId, routineId]
      );
      if (!result.rowCount || Number(result.rows[0].current_day) !== day) {
        const error = new Error("Actualizá el progreso e intentá de nuevo.");
        error.status = 409;
        throw error;
      }
      const previous = result.rows[0];
      const finished = day === total;
      const completedDays = finished ? [] : [...previous.completed_days, day];
      const updated = await client.query(
        `UPDATE routine_replay_states SET cycle = $3, current_day = $4,
         completed_days = $5::jsonb, updated_at = NOW()
         WHERE user_id = $1 AND routine_id = $2
         RETURNING cycle, current_day, completed_days`,
        [userId, routineId, Number(previous.cycle) + (finished ? 1 : 0),
          finished ? 1 : day + 1, JSON.stringify(completedDays)]
      );
      const row = updated.rows[0];
      return { cycle: Number(row.cycle), currentDay: Number(row.current_day),
        completedDays: row.completed_days };
    });
    res.set("Cache-Control", "no-store").json({ ok: true, userId, routineId, state });
  } catch (error) { next(error); }
});


// NU APP · SINCRONIZACIÓN DURABLE DE PROGRESO V1
// El cliente conserva una outbox local y sólo elimina operaciones
// después de que esta transacción las confirma.
app.post("/api/progress/sync", async (req, res, next) => {
  try {
    const userId = String(req.body.userId || "").trim();
    const rawOperations = Array.isArray(req.body.operations)
      ? req.body.operations
      : [];

    if (!userId) {
      const error = new Error("Usuario requerido.");
      error.status = 400;
      throw error;
    }

    if (rawOperations.length > 100) {
      const error = new Error("Demasiadas operaciones de progreso.");
      error.status = 400;
      throw error;
    }

    const result = await withTransaction(async client => {
      await advanceIfEligible(client, userId);
      await advanceProductRoutinesIfEligible(client, userId);

      const userResult = await client.query(
        `SELECT id, cycle, current_day, created_at
         FROM users
         WHERE id = $1
         FOR UPDATE`,
        [userId]
      );

      if (!userResult.rowCount) {
        const error = new Error("Usuario no encontrado.");
        error.status = 404;
        throw error;
      }

      const user = userResult.rows[0];
      const ackedIds = [];
      const deferredIds = [];
      const seenIds = new Set();
      let collagenTouched = false;
      const productTouched = new Set();

      for (const raw of rawOperations) {
        const id = String(raw?.id || "").trim();
        const routineId = String(raw?.routineId || "").trim();
        const day = Number(raw?.day);
        const completedAtRaw = raw?.completedAt;

        if (!id || seenIds.has(id)) continue;
        seenIds.add(id);

        if (routineId === "collagen-30") {
          if (!Number.isInteger(day) || day < 1 || day > MAX_DAY) {
            continue;
          }

          const currentDay = Number(user.current_day);
          if (day > currentDay) {
            deferredIds.push(id);
            continue;
          }

          const completedAt = normalizeClientCompletedAt(
            completedAtRaw,
            { minAt: user.created_at }
          );

          await client.query(
            `INSERT INTO day_progress (
               user_id,
               cycle,
               day,
               completed_at
             )
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (user_id, cycle, day)
             DO UPDATE SET
               completed_at = COALESCE(
                 day_progress.completed_at,
                 EXCLUDED.completed_at
               )`,
            [userId, user.cycle, day, completedAt]
          );

          collagenTouched = true;
          ackedIds.push(id);
          continue;
        }

        if (!PRODUCT_ROUTINE_IDS_V98.has(routineId)) {
          continue;
        }

        if (!Number.isInteger(day) || day < 1 || day > 10) {
          continue;
        }

        await client.query(
          `INSERT INTO product_routine_states (
             user_id,
             routine_id,
             current_day
           )
           VALUES ($1, $2, 1)
           ON CONFLICT (user_id, routine_id)
           DO NOTHING`,
          [userId, routineId]
        );

        const stateResult = await client.query(
          `SELECT current_day
           FROM product_routine_states
           WHERE user_id = $1
             AND routine_id = $2
           FOR UPDATE`,
          [userId, routineId]
        );

        const currentDay =
          Number(stateResult.rows[0]?.current_day || 1);

        if (day > currentDay) {
          deferredIds.push(id);
          continue;
        }

        const completedAt = normalizeClientCompletedAt(
          completedAtRaw,
          { minAt: user.created_at }
        );

        await client.query(
          `INSERT INTO product_routine_day_progress (
             user_id,
             routine_id,
             day,
             completed_at
           )
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (user_id, routine_id, day)
           DO UPDATE SET
             completed_at = COALESCE(
               product_routine_day_progress.completed_at,
               EXCLUDED.completed_at
             ),
             updated_at = NOW()`,
          [userId, routineId, day, completedAt]
        );

        productTouched.add(routineId);
        ackedIds.push(id);
      }

      if (collagenTouched) {
        await recalculatePendingUnlock(client, userId);
      }

      for (const routineId of productTouched) {
        await recalculateProductRoutinePendingUnlock(
          client,
          userId,
          routineId
        );
      }

      await advanceIfEligible(client, userId);
      await advanceProductRoutinesIfEligible(client, userId);

      return {
        ackedIds,
        deferredIds,
        canonicalState: await getState(client, userId),
        productState: await getProductRoutineStatesV98(client, userId)
      };
    });

    res.json({
      ok: true,
      ...result
    });
  } catch (error) {
    next(error);
  }
});


app.get(
  "/api/push/public-key",
  (req, res, next) => {
    try {
      assertPushConfigured();

      res.json({
        ok: true,
        publicKey:
          VAPID_PUBLIC_KEY
      });
    } catch (error) {
      next(error);
    }
  }
);

app.post(
  "/api/push/subscribe",
  async (req, res, next) => {
    try {
      assertDatabase();
      assertPushConfigured();

      const userId =
        String(
          req.body.userId || ""
        ).trim();

      if (!userId) {
        const error =
          new Error(
            "Falta userId."
          );

        error.status = 400;

        throw error;
      }

      const subscription =
        normalizePushSubscription(
          req.body.subscription
        );

      const userResult =
        await pool.query(
          `
          SELECT id
          FROM users
          WHERE id = $1
          `,
          [userId]
        );

      if (!userResult.rowCount) {
        const error =
          new Error(
            "Usuario no encontrado."
          );

        error.status = 404;

        throw error;
      }

      await pool.query(
        `
        INSERT INTO push_subscriptions (
          user_id,
          endpoint,
          subscription
        )
        VALUES (
          $1, $2, $3::jsonb
        )
        ON CONFLICT (endpoint)
        DO UPDATE SET
          user_id = EXCLUDED.user_id,
          subscription =
            EXCLUDED.subscription,
          updated_at = NOW()
        `,
        [
          userId,
          subscription.endpoint,
          JSON.stringify(
            subscription
          )
        ]
      );

      res.json({
        ok: true,
        subscribed: true
      });
    } catch (error) {
      next(error);
    }
  }
);

app.post(
  "/api/push/unsubscribe",
  async (req, res, next) => {
    try {
      assertDatabase();

      const userId =
        String(
          req.body.userId || ""
        ).trim();

      const endpoint =
        String(
          req.body.endpoint || ""
        ).trim();

      if (!userId || !endpoint) {
        const error =
          new Error(
            "Faltan datos para eliminar la suscripción."
          );

        error.status = 400;

        throw error;
      }

      await pool.query(
        `
        DELETE FROM push_subscriptions
        WHERE
          user_id = $1
          AND endpoint = $2
        `,
        [
          userId,
          endpoint
        ]
      );

      res.json({
        ok: true,
        subscribed: false
      });
    } catch (error) {
      next(error);
    }
  }
);

app.post(
  "/api/push/test",
  pushTestLimiter,
  async (req, res, next) => {
    try {
      assertAdminTestRoutesEnabled();
      assertAdminTestToken(req);
      assertDatabase();
      assertPushConfigured();

      const userId =
        String(
          req.body.userId || ""
        ).trim();

      if (!userId) {
        const error =
          new Error(
            "Falta userId."
          );

        error.status = 400;

        throw error;
      }

      const result =
        await pool.query(
          `
          SELECT
            id,
            endpoint,
            subscription
          FROM push_subscriptions
          WHERE user_id = $1
          ORDER BY updated_at DESC
          `,
          [userId]
        );

      if (!result.rowCount) {
        const error =
          new Error(
            "Este usuario no tiene dispositivos suscriptos."
          );

        error.status = 404;

        throw error;
      }

      const payload =
        JSON.stringify({
          title:
            "🔥 Notificaciones activadas",
          body:
            "La PWA ya puede avisarte cuando tu próximo día esté disponible.",
          url: "/"
        });

      let sent = 0;
      let removed = 0;

      for (
        const row of result.rows
      ) {
        try {
          await webpush
            .sendNotification(
              row.subscription,
              payload
            );

          sent += 1;
        } catch (error) {
          if (
            error.statusCode === 404 ||
            error.statusCode === 410
          ) {
            await pool.query(
              `
              DELETE FROM push_subscriptions
              WHERE id = $1
              `,
              [row.id]
            );

            removed += 1;
          } else {
            throw error;
          }
        }
      }

      res.json({
        ok: true,
        sent,
        removed
      });
    } catch (error) {
      next(error);
    }
  }
);

app.post(
  "/api/admin/foco-test",
  async (req, res, next) => {
    try {
      assertAdminTestRoutesEnabled();
      assertDatabase();
      assertPushConfigured();
      assertAdminTestToken(req);

      const userId = String(req.body.userId || "").trim();
      if (!userId) {
        const error = new Error("Falta userId.");
        error.status = 400;
        throw error;
      }

      const result = await pool.query(
        `
        SELECT id, subscription
        FROM push_subscriptions
        WHERE user_id = $1
        ORDER BY updated_at DESC
        `,
        [userId]
      );

      if (!result.rowCount) {
        const error = new Error(
          "Este usuario no tiene dispositivos suscriptos."
        );
        error.status = 404;
        throw error;
      }

      const payload = JSON.stringify({
        title: "Foco en vivo",
        body: "La ventana de Foco está lista para abrirse.",
        url: "/?focoEvent=live",
        tag: `foco_test_${Date.now()}`,
        focoEvent: true,
        focoKind: "live"
      });

      let sent = 0;
      let removed = 0;

      for (const row of result.rows) {
        try {
          await webpush.sendNotification(row.subscription, payload);
          sent += 1;
        } catch (error) {
          if (error.statusCode === 404 || error.statusCode === 410) {
            await pool.query(
              "DELETE FROM push_subscriptions WHERE id = $1",
              [row.id]
            );
            removed += 1;
          } else {
            throw error;
          }
        }
      }

      res.json({ ok: true, sent, removed });
    } catch (error) {
      next(error);
    }
  }
);




app.use(
  "/api/admin",
  adminLimiter,
  (req, res, next) => {
    try {
      assertAdminTestRoutesEnabled();
      next();
    } catch (error) {
      next(error);
    }
  }
);

app.post(
  "/api/admin/schedule-auto-test-latest",
  async (req, res, next) => {
    try {
      assertAdminTestRoutesEnabled();
      assertDatabase();
      assertPushConfigured();
      assertAdminTestToken(req);

      const seconds =
        Math.min(
          Math.max(
            Number(
              req.body.seconds ||
              120
            ),
            10
          ),
          3600
        );

      const result =
        await pool.query(
          `
          SELECT
            u.id,
            u.name,
            u.current_day,
            u.cycle
          FROM push_subscriptions ps
          JOIN users u
            ON u.id = ps.user_id
          ORDER BY
            ps.updated_at DESC
          LIMIT 1
          `
        );

      if (!result.rowCount) {
        const error =
          new Error(
            "No hay dispositivos suscriptos."
          );

        error.status = 404;

        throw error;
      }

      const user =
        result.rows[0];

      if (
        Number(user.current_day) >=
        MAX_DAY
      ) {
        const error =
          new Error(
            "El usuario ya está en el último día de la prueba."
          );

        error.status = 409;

        throw error;
      }

      const progress =
        await pool.query(
          `
          SELECT opened_at
          FROM day_progress
          WHERE
            user_id = $1
            AND cycle = $2
            AND day = $3
          `,
          [
            user.id,
            user.cycle,
            user.current_day
          ]
        );

      if (
        !progress.rows[0]
          ?.opened_at
      ) {
        const error =
          new Error(
            `Primero abrí el Día ${user.current_day} en la PWA.`
          );

        error.status = 409;

        throw error;
      }

      const scheduled =
        await pool.query(
          `
          UPDATE users
          SET
            next_unlock_at =
              NOW() +
              ($2 * INTERVAL '1 second'),
            updated_at = NOW()
          WHERE id = $1
          RETURNING next_unlock_at
          `,
          [
            user.id,
            seconds
          ]
        );

      res.json({
        ok: true,
        userId: user.id,
        name: user.name,
        currentDay:
          Number(user.current_day),
        nextDay:
          Number(user.current_day) + 1,
        scheduledFor:
          scheduled.rows[0]
            .next_unlock_at,
        seconds
      });
    } catch (error) {
      next(error);
    }
  }
);

// NU APP V119 · Despertador seguro para Autoscale.
// Endpoint exclusivo para el cron externo; no habilita rutas administrativas.
app.post(
  "/api/cron/scheduler-run",
  cronLimiter,
  async (req, res, next) => {
    try {
      assertCronSecret(req);
      await contentCalendar.run();
      if (!LEGACY_SCHEDULER_ENABLED) await processFocoNotificationsV1();
      await journeyReminders.run();
      await runSchedulerCycle();
      res.json({ ok: true });
    } catch (error) {
      next(error);
    }
  }
);

app.post(
  "/api/admin/scheduler-run",
  async (req, res, next) => {
    try {
      assertAdminTestRoutesEnabled();
      assertAdminTestToken(req);

      await runSchedulerCycle();

      res.json({
        ok: true
      });
    } catch (error) {
      next(error);
    }
  }
);

app.post(
  "/api/admin/push-test-latest",
  async (req, res, next) => {
    try {
      assertAdminTestRoutesEnabled();
      assertDatabase();
      assertPushConfigured();
      assertAdminTestToken(req);

      const result =
        await pool.query(
          `
          SELECT
            ps.id,
            ps.user_id,
            ps.subscription,
            u.name
          FROM push_subscriptions ps
          JOIN users u
            ON u.id = ps.user_id
          ORDER BY
            ps.updated_at DESC
          LIMIT 1
          `
        );

      if (!result.rowCount) {
        const error =
          new Error(
            "No hay dispositivos suscriptos."
          );

        error.status = 404;

        throw error;
      }

      const row =
        result.rows[0];

      const payload =
        JSON.stringify({
          title:
            "🔥 Prueba en segundo plano",
          body:
            "Si estás viendo esto, el push funciona aunque la PWA no esté abierta.",
          url: "/"
        });

      try {
        await webpush
          .sendNotification(
            row.subscription,
            payload
          );
      } catch (error) {
        if (
          error.statusCode === 404 ||
          error.statusCode === 410
        ) {
          await pool.query(
            `
            DELETE FROM push_subscriptions
            WHERE id = $1
            `,
            [row.id]
          );
        }

        throw error;
      }

      res.json({
        ok: true,
        sent: 1,
        userId: row.user_id,
        name: row.name
      });
    } catch (error) {
      next(error);
    }
  }
);



// NU APP · APP STORAGE RANGE NATIVO V108
// Sirve bot/active/ y routines/active/ con byte ranges nativos de GCS.
// Evita descargar el objeto completo y evita recalcular SHA-256 por request.
const botAssetStorage = new ObjectStorageClient();
const BOT_ASSET_STORAGE_PREFIX = "bot/active/";
const ROUTINE_ASSET_STORAGE_PREFIX = "routines/active/";
// Los assets versionados y con SHA-256 son inmutables: conservar sus metadatos
// reduce consultas remotas repetidas antes de cada reproduccion.
const ASSET_METADATA_CACHE_TTL_MS = 5 * 60 * 1000;
const ASSET_HASH_METADATA_CACHE_TTL_MS = 30 * 60 * 1000;
const ASSET_METADATA_CACHE_MAX = 2048;
const assetMetadataCacheV108 = new Map();
const assetMetadataInflightV108 = new Map();
let assetBucketPromiseV108 = null;

function botAssetContentType(objectName) {
  const extension = path.posix.extname(objectName).toLowerCase();
  const types = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".pdf": "application/pdf",
    ".mp4": "video/mp4",
    ".mov": "video/quicktime",
    ".m4v": "video/x-m4v",
    ".webm": "video/webm",
    ".json": "application/json; charset=utf-8",
    ".txt": "text/plain; charset=utf-8"
  };

  return types[extension] || "application/octet-stream";
}

function parseBotAssetRange(rangeHeader, totalSize) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(String(rangeHeader || "").trim());
  if (!match || totalSize <= 0) return null;

  const rawStart = match[1];
  const rawEnd = match[2];
  let start;
  let end;

  if (!rawStart) {
    const suffixLength = Number(rawEnd);
    if (!Number.isInteger(suffixLength) || suffixLength <= 0) return null;
    start = Math.max(totalSize - suffixLength, 0);
    end = totalSize - 1;
  } else {
    start = Number(rawStart);
    end = rawEnd ? Number(rawEnd) : totalSize - 1;
  }

  if (
    !Number.isInteger(start) ||
    !Number.isInteger(end) ||
    start < 0 ||
    start >= totalSize ||
    end < start
  ) {
    return { unsatisfiable: true };
  }

  return {
    start,
    end: Math.min(end, totalSize - 1)
  };
}

function normalizeStorageEtagV108(value, objectName) {
  const raw = String(value || "").replace(/^W\//, "").replace(/^"|"$/g, "");
  if (raw) return `"${raw}"`;

  const canonicalHash = path.posix
    .basename(objectName, path.posix.extname(objectName))
    .toLowerCase();

  return /^[a-f0-9]{64}$/.test(canonicalHash)
    ? `"${canonicalHash}"`
    : undefined;
}

async function getAssetBucketV108() {
  if (!assetBucketPromiseV108) {
    assetBucketPromiseV108 = botAssetStorage.getBucket().catch(error => {
      // Un error transitorio no debe bloquear para siempre los siguientes intentos.
      assetBucketPromiseV108 = null;
      throw error;
    });
  }

  return assetBucketPromiseV108;
}

function rememberAssetMetadataV108(objectName, value) {
  assetMetadataCacheV108.delete(objectName);
  assetMetadataCacheV108.set(objectName, {
    expiresAt: Date.now() + (
      /\/[a-f0-9]{64}\.[a-z0-9]+$/i.test(objectName)
        ? ASSET_HASH_METADATA_CACHE_TTL_MS
        : ASSET_METADATA_CACHE_TTL_MS
    ),
    value
  });

  while (assetMetadataCacheV108.size > ASSET_METADATA_CACHE_MAX) {
    const oldestKey = assetMetadataCacheV108.keys().next().value;
    if (!oldestKey) break;
    assetMetadataCacheV108.delete(oldestKey);
  }
}

async function getAssetFileV108(objectName) {
  const cached = assetMetadataCacheV108.get(objectName);
  if (cached && cached.expiresAt > Date.now()) {
    assetMetadataCacheV108.delete(objectName);
    assetMetadataCacheV108.set(objectName, cached);
    return cached.value;
  }

  assetMetadataCacheV108.delete(objectName);

  // Si dos videos/posters piden el mismo objeto a la vez, una sola consulta
  // remota abastece a todos. Los fallos no quedan cacheados.
  let pending = assetMetadataInflightV108.get(objectName);
  if (!pending) {
    pending = (async () => {
      const bucket = await getAssetBucketV108();
      const file = bucket.file(objectName);
      const [metadata] = await file.getMetadata();
      const totalSize = Number(metadata.size);

      if (!Number.isSafeInteger(totalSize) || totalSize < 0) {
        const error = new Error("Tamaño de asset inválido.");
        error.status = 502;
        throw error;
      }

      const value = {
        file,
        totalSize,
        contentType: metadata.contentType || botAssetContentType(objectName),
        etag: normalizeStorageEtagV108(metadata.etag, objectName)
      };

      rememberAssetMetadataV108(objectName, value);
      return value;
    })();
    assetMetadataInflightV108.set(objectName, pending);
  }

  try {
    return await pending;
  } finally {
    if (assetMetadataInflightV108.get(objectName) === pending) {
      assetMetadataInflightV108.delete(objectName);
    }
  }
}

function validAssetRelativePathV108(requestPath) {
  const relativePath = decodeURIComponent(requestPath).replace(/^\/+/, "");

  if (
    !relativePath ||
    relativePath.includes("..") ||
    relativePath.includes("\\") ||
    !/^[A-Za-z0-9._/-]+$/.test(relativePath)
  ) {
    return null;
  }

  return relativePath;
}

function pipeAssetStreamV108(stream, res, next) {
  let handled = false;

  stream.once("error", error => {
    if (handled) return;
    handled = true;

    if (res.headersSent) {
      res.destroy(error);
      return;
    }

    next(error);
  });

  res.once("finish", () => {
    handled = true;
  });

  res.once("close", () => {
    if (!handled) {
      handled = true;
      stream.destroy();
    }
  });

  stream.pipe(res);
}

function createStorageAssetHandlerV108(prefix, logLabel, resolveOrganized = null, nextWhenMissing = false) {
  return async (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      return res.status(405).set("Allow", "GET, HEAD").end();
    }

    try {
      const relativePath = validAssetRelativePathV108(req.path);
      if (!relativePath) return res.status(400).end();

      const objectName = prefix + relativePath;
      let asset = resolveOrganized ? await resolveOrganized(req) : null;
      const usingOrganized = Boolean(asset);
      if (!asset && nextWhenMissing) return next();

      if (!asset) {
        try {
          asset = await getAssetFileV108(objectName);
        } catch (error) {
          if (Number(error?.code) === 404 || Number(error?.status) === 404) {
            console.warn(`[${logLabel}] No disponible:`, objectName);
            return res.status(404).end();
          }
          throw error;
        }
      }

      const { file, totalSize, contentType, etag } = asset;
      const range = parseBotAssetRange(req.headers.range, totalSize);
      const commonHeaders = {
        "Accept-Ranges": "bytes",
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Type": contentType,
        ...(resolveOrganized ? {"X-Nu-Asset-Layout": usingOrganized ? "library-v1" : "legacy"} : {})
      };

      if (etag) commonHeaders.ETag = etag;
      res.set(commonHeaders);

      if (shouldReturnNotModifiedV114(req, etag)) {
        return res.status(304).end();
      }

      if (
        req.headers.range &&
        shouldHonorRangeV114(req, etag)
      ) {
        if (!range || range.unsatisfiable) {
          return res
            .status(416)
            .set("Content-Range", `bytes */${totalSize}`)
            .end();
        }

        const contentLength = range.end - range.start + 1;
        res.status(206).set({
          "Content-Range": `bytes ${range.start}-${range.end}/${totalSize}`,
          "Content-Length": String(contentLength)
        });

        if (req.method === "HEAD") return res.end();

        const stream = file.createReadStream({
          start: range.start,
          end: range.end,
          decompress: false
        });

        return pipeAssetStreamV108(stream, res, next);
      }

      res.status(200).set("Content-Length", String(totalSize));
      if (req.method === "HEAD") return res.end();

      return pipeAssetStreamV108(
        file.createReadStream({ decompress: false }),
        res,
        next
      );
    } catch (error) {
      next(error);
    }
  };
}

// Biblioteca Internacional: ruta de solo lectura, aislada de los assets existentes.
// Los índices se resuelven contra una lista cerrada de materiales aprobados.
const internationalLibraryCatalog = require("./biblioteca-internacional-catalog.json");
const lumiBoostKit = require("./kit-lumispa-boost");
const europeComboEs = require("./international-combo-es");
const portugalCollagen = require("./international-collagen-pt");
const organizedEurope = require("./international-asset-layout");
const organizedGeneralRoutines = require("./general-routine-asset-layout");
app.get("/api/routine-library-status", async (req, res, next) => {
  res.set("Cache-Control", "no-store");
  try {
    const collections = await Promise.all(Object.values({...organizedGeneralRoutines.collections,...organizedEurope.collections}).map(async collection => {
      let ready = false;
      try { ready = (await getAssetFileV108(collection.readyPath)).totalSize > 0; }
      catch (error) { if (!organizedEurope.isMissing(error)) throw error; }
      return {id:collection.route,ready,days:collection.days,materials:collection.materials,files:collection.files.length};
    }));
    res.json({layout:"library-v1",collections});
  } catch (error) { next(error); }
});
const internationalCollectionFolders = Object.freeze({
  "collagen-es": ["collagen", "es", "ES COLAGENO"],
  "collagen-pt": ["collagen", "pt", "PT COLAGENO"],
  "collagen-it": ["collagen", "it", "IT COLAGENO"],
  "lumispa-it": ["lumispa", "it", "IT LUMI"],
  "lumispa-collagen-es": ["lumispa-collagen", "es", "ES LUMI COLAGENO"]
});
const internationalOptimizedPreviewKeys = new Set([
  "collagen/it/3/4",
  "lumispa/it/3/3",
  "collagen/it/6/2",
  "collagen/es/6/2",
  "lumispa/it/6/3"
]);

// La nueva colección solo aparece tras completar y verificar su importación.
app.get("/api/europe-combo-status", async (req, res, next) => {
  res.set("Cache-Control", "no-store");
  try {
    const marker = await getAssetFileV108(europeComboEs.readyPath);
    return res.json({ ready: marker.totalSize > 0 });
  } catch (error) {
    if (Number(error?.code) === 404 || Number(error?.status) === 404) return res.json({ ready: false });
    return next(error);
  }
});

app.get("/api/portugal-collagen-status", async (req, res, next) => {
  res.set("Cache-Control", "no-store");
  try {
    const marker = await getAssetFileV108(portugalCollagen.readyPath);
    return res.json({ ready: marker.totalSize > 0 });
  } catch (error) {
    if (Number(error?.code) === 404 || Number(error?.status) === 404) return res.json({ ready: false });
    return next(error);
  }
});

// La tarjeta aparece solo después de organizar y verificar los 21 archivos en Replit.
app.get("/api/lumispa-boost-status", async (req, res, next) => {
  res.set("Cache-Control", "no-store");
  try {
    const marker = await getAssetFileV108(lumiBoostKit.readyPath);
    return res.json({ ready: marker.totalSize > 0 });
  } catch (error) {
    if (Number(error?.code) === 404 || Number(error?.status) === 404) return res.json({ ready: false });
    return next(error);
  }
});

app.use("/api/lumispa-boost-assets/:day/:index", async (req, res, next) => {
  if (req.method !== "GET" && req.method !== "HEAD") return res.status(405).set("Allow", "GET, HEAD").end();
  const day = Number(req.params.day);
  const index = Number(req.params.index);
  if (!Number.isInteger(day) || day < 1 || day > 5 || !Number.isInteger(index) || index < 1) return res.status(404).end();
  const item = lumiBoostKit.manifest.files.find(file => file.day === day && file.index === index);
  if (!item) return res.status(404).end();
  if (Object.prototype.hasOwnProperty.call(req.query, "poster") ||
      Object.prototype.hasOwnProperty.call(req.query, "variant")) return res.status(404).end();
  try {
    const marker = await getAssetFileV108(lumiBoostKit.readyPath);
    if (!(marker.totalSize > 0)) return res.status(404).end();
    const { file, totalSize, contentType, etag } = await getAssetFileV108(lumiBoostKit.remotePath(item));
    res.set({ "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=86400", "Content-Type": contentType });
    if (etag) res.set("ETag", etag);
    if (shouldReturnNotModifiedV114(req, etag)) return res.status(304).end();
    if (req.headers.range && shouldHonorRangeV114(req, etag)) {
      const range = parseBotAssetRange(req.headers.range, totalSize);
      if (!range || range.unsatisfiable) return res.status(416).set("Content-Range", `bytes */${totalSize}`).end();
      res.status(206).set({
        "Content-Range": `bytes ${range.start}-${range.end}/${totalSize}`,
        "Content-Length": String(range.end - range.start + 1)
      });
      if (req.method === "HEAD") return res.end();
      return pipeAssetStreamV108(file.createReadStream({ start: range.start, end: range.end, decompress: false }), res, next);
    }
    res.status(200).set("Content-Length", String(totalSize));
    if (req.method === "HEAD") return res.end();
    return pipeAssetStreamV108(file.createReadStream({ decompress: false }), res, next);
  } catch (error) {
    if (Number(error?.code) === 404 || Number(error?.status) === 404) return res.status(404).end();
    return next(error);
  }
});

app.use("/api/international-assets/:collection/:day/:index", async (req, res, next) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return res.status(405).set("Allow", "GET, HEAD").end();
  }
  const collection = internationalCollectionFolders[req.params.collection];
  const day = Number(req.params.day);
  const index = Number(req.params.index);
  if (!collection || !Number.isInteger(day) || day < 1 || day > 10 ||
      !Number.isInteger(index) || index < 1) return res.status(404).end();
  const files = internationalLibraryCatalog[`${collection[0]}/${collection[1]}/${day}`];
  const item = files?.[index - 1];
  if (!item || !/^[0-9]+\.(?:jpg|jpeg|png|mp4|mov)$/i.test(item.filename)) {
    return res.status(404).end();
  }
  // Solo cinco MP4 aprobados pueden solicitar una variante de prueba.
  const optimizedPreviewRequested = req.query.v === "optimized-preview-20261106";
  if (optimizedPreviewRequested &&
      (item.type !== "video" ||
       !internationalOptimizedPreviewKeys.has(collection[0]+"/"+collection[1]+"/"+day+"/"+index))) {
    return res.status(404).end();
  }

  // Variantes verificadas: 55 posters y 82 pares preview/thumbnail.
  // Los nombres siempre se derivan del catálogo aprobado.
  const posterRequested = Object.prototype.hasOwnProperty.call(req.query, "poster");
  const variantRequested = Object.prototype.hasOwnProperty.call(req.query, "variant");
  if (posterRequested && variantRequested) return res.status(404).end();
  const validPoster = posterRequested &&
    req.query.poster === "first-frame" &&
    item.type === "video" && /^[0-9]+\.mp4$/i.test(item.filename);
  const validVariant = variantRequested &&
    (req.query.variant === "preview" || req.query.variant === "thumb") &&
    item.type === "image" && /^[0-9]+\.(?:jpg|png)$/i.test(item.filename);
  if ((posterRequested && !validPoster) || (variantRequested && !validVariant)) {
    return res.status(404).end();
  }
  const assetFilename = validPoster
    ? item.filename.replace(/\.mp4$/i, ".jpg")
    : validVariant
      ? item.filename.replace(/\.(?:jpg|png)$/i, "." + req.query.variant + ".jpg")
      : item.filename;
  const folderNames = [`DIA ${day}`, `DÍA ${day}`];
  const filenames = [assetFilename];
  if (/\.jpg$/i.test(assetFilename)) filenames.push(assetFilename.replace(/\.jpg$/i, ".JPG"));
  let asset;
  let selectedVariant = "original";
  try {
    const organizedRole = validPoster ? "poster" : validVariant ? req.query.variant : optimizedPreviewRequested ? "optimized" : "original";
    asset = await organizedEurope.resolveAsset(getAssetFileV108, req.params.collection, day, index, organizedRole);
    const usingOrganized = Boolean(asset);
    if (asset) selectedVariant = optimizedPreviewRequested ? "optimized-preview" : "organized";
    // Las copias Preview viven fuera de bot/active. Si todavía no se subieron,
    // el video original sigue funcionando y no queda cacheado como optimizado.
    const sources = req.params.collection === europeComboEs.route
      ? [["combo-preview", europeComboEs.manifest.prefix]]
      : req.params.collection === portugalCollagen.route
      ? [["portugal-preview", portugalCollagen.manifest.prefix]]
      : optimizedPreviewRequested
      ? [["optimized-preview", "bot/preview/international/optimized-20261106"],
         ["original-fallback", "bot/active/international/v1"]]
      : [["original", "bot/active/international/v1"]];
    for (const [variant, prefix] of asset ? [] : sources) {
      // Los nombres de carpeta pueden conservar o perder el acento.
      for (const folder of folderNames) {
        for (const filename of [...new Set(filenames)]) {
          const name = `${prefix}/${collection[2]}/${folder}/${filename}`;
          try { asset = await getAssetFileV108(name); selectedVariant = variant; break; }
          catch (error) {
            if (Number(error?.code) !== 404 && Number(error?.status) !== 404) throw error;
          }
        }
        if (asset) break;
      }
      if (asset) break;
    }
    if (!asset) return res.status(404).end();

    const { file, totalSize, contentType, etag } = asset;
    const cacheControl = optimizedPreviewRequested && selectedVariant !== "optimized-preview"
      ? "no-store"
      : validPoster || validVariant
        ? "public, max-age=31536000, immutable"
        : "public, max-age=86400";
    const headers = {
      "Accept-Ranges": "bytes", "Cache-Control": cacheControl, "Content-Type": contentType,
      "X-Nu-Asset-Layout": usingOrganized ? "library-v1" : "legacy",
      ...(optimizedPreviewRequested ? { "X-Nu-International-Variant": selectedVariant } : {})
    };
    if (etag) headers.ETag = etag;
    res.set(headers);
    if (shouldReturnNotModifiedV114(req, etag)) return res.status(304).end();
    if (req.headers.range && shouldHonorRangeV114(req, etag)) {
      const range = parseBotAssetRange(req.headers.range, totalSize);
      if (!range || range.unsatisfiable) return res.status(416).set("Content-Range", `bytes */${totalSize}`).end();
      res.status(206).set({
        "Content-Range": `bytes ${range.start}-${range.end}/${totalSize}`,
        "Content-Length": String(range.end - range.start + 1)
      });
      if (req.method === "HEAD") return res.end();
      return pipeAssetStreamV108(file.createReadStream({start:range.start,end:range.end,decompress:false}),res,next);
    }
    res.status(200).set("Content-Length", String(totalSize));
    if (req.method === "HEAD") return res.end();
    return pipeAssetStreamV108(file.createReadStream({decompress:false}),res,next);
  } catch (error) { return next(error); }
});

app.use(
  "/api/bot-assets",
  createStorageAssetHandlerV108(BOT_ASSET_STORAGE_PREFIX, "bot-assets")
);

app.use(
  "/api/routine-assets",
  createStorageAssetHandlerV108(ROUTINE_ASSET_STORAGE_PREFIX, "routine-assets",
    req => organizedGeneralRoutines.resolveAlias(getAssetFileV108, "/api/routine-assets" + req.path))
);

// Las URLs guardadas en favoritos y en las rutinas conservan su identidad.
// Si no existe una copia activada, express.static sirve el archivo original.
const organizedStaticRoutineAssets = createStorageAssetHandlerV108("", "organized-routine-assets",
  req => organizedGeneralRoutines.resolveAlias(getAssetFileV108, "/assets" + req.path), true);
app.use("/assets", (req, res, next) => {
  if (!organizedGeneralRoutines.aliases.has("/assets" + req.path)) return next();
  return organizedStaticRoutineAssets(req, res, next);
});

function isBlockedPublicPath(requestPath) {
  const normalizedPath =
    String(requestPath || "")
      .replace(/\\/g, "/")
      .toLowerCase();

  const segments =
    normalizedPath
      .split("/")
      .filter(Boolean);

  const extension =
    path.posix.extname(
      normalizedPath
    );

  const blockedFiles =
    new Set([
      "/migration-pilot-identity-v0.sql",
      "/pilot-crypto-v0.js",
      "/pilot-crypto-v0.test.js",
      "/pilot-identity-routes-v0-design.md",
      "/pilot-identity-routes-v0.js",
      "/pilot-identity-routes-v0.test.js",
      "/pilot-identity-server-v0.test.js",
      "/pilot-identity-store-v0.js",
      "/pilot-identity-store-v0.test.js",
      "/server.js",
      "/review-mode.js",
      "/package.json",
      "/package-lock.json",
      "/schema.sql",
      "/file-tree.txt"
    ]);

  const blockedExtensions =
    new Set([
      ".zip",
      ".txt",
      ".sql",
      ".log",
      ".bak",
      ".backup",
      ".py",
      ".sh",
      ".tgz"
    ]);

  const blockedDirectory =
    segments.some(segment =>
      segment === "node_modules" ||
      segment === "attached_assets" ||
      segment === "migration-collagen-assets-v1" ||
      segment === "collagen-assets-downloader-v1" ||
      segment === "_archive-manychat" ||
      segment.startsWith("_backup-") ||
      segment.startsWith("_entrega-") ||
      segment.startsWith(
        "respaldo-"
      )
    );

  return (
    blockedFiles.has(
      normalizedPath
    ) ||
    blockedExtensions.has(
      extension
    ) ||
    blockedDirectory
  );
}

app.use(
  (req, res, next) => {
    if (
      isBlockedPublicPath(
        req.path
      )
    ) {
      return res
        .status(404)
        .end();
    }

    next();
  }
);

// Review-only controls must not become available on the published app.
app.get("/api/review-mode.js", (req, res) => {
  const { isReviewModeAllowed } = require("./review-mode");
  res.set("Cache-Control", "no-store");
  res.type("application/javascript").send(
    `window.NuReviewModeAllowed = ${isReviewModeAllowed()};`
  );
});

// Isolated visual review: never serve the preview page in a published environment.
app.get("/notification-preview-v1.html", (req, res, next) => {
  if (!require("./review-mode").isReviewModeAllowed()) return res.status(404).end();
  res.set("Cache-Control", "no-store");
  return next();
});

app.use(
  express.static(
    __dirname,
    {
      dotfiles: "deny",
      index: "index.html"
    }
  )
);

app.use(
  (error, req, res, next) => {
    const requestedStatus =
      Number(
        error?.status ||
        error?.statusCode ||
        500
      );

    const status =
      Number.isInteger(
        requestedStatus
      ) &&
      requestedStatus >= 400 &&
      requestedStatus <= 599
        ? requestedStatus
        : 500;

    console.error(
      `[${req.method} ${req.originalUrl}]`,
      error
    );

    const publicMessage =
      status >= 500
        ? "Error interno del servidor."
        : (
            error?.message ||
            "No se pudo completar la solicitud."
          );

    res.status(
      status
    ).json({
      ok: false,
      error: publicMessage
    });
  }
);

async function start() {
  try {
    await initDatabase();
  } catch (error) {
    console.error(
      "No se pudo inicializar PostgreSQL:",
      error
    );
  }

  app.listen(
    PORT,
    "0.0.0.0",
    () => {
      console.log(
        `Servidor listo en puerto ${PORT}`
      );

      startScheduler();
    }
  );
}

start();

