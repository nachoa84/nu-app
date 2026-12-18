"use strict";

// Recordatorios del recorrido inicial. El progreso de metas y otros textos
// personales permanece en el dispositivo y nunca se envía con esta operación.
const JOURNEY_TASK_COUNT_V1 = 11;
const MAX_ATTEMPTS = 5;

function parseJourneyProgressV1(input = {}) {
  const userId = typeof input.userId === "string" ? input.userId.trim() : "";
  const completed = input.completed;
  if (!userId || userId.length > 200 || !Number.isInteger(completed) ||
      completed < 0 || completed > JOURNEY_TASK_COUNT_V1) {
    const error = new Error("Progreso del recorrido inválido.");
    error.status = 400;
    throw error;
  }
  return { userId, completed, started: input.started === true };
}

function nextJourneyReminderAtV1(DateTime, now, timezone, notificationTime) {
  const zone = DateTime.now().setZone(timezone).isValid
    ? timezone : "America/Argentina/Buenos_Aires";
  const time = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(notificationTime || ""));
  const hour = time ? Number(time[1]) : 7;
  const minute = time ? Number(time[2]) : 0;
  // El primer aviso llega al día siguiente en el horario elegido.
  return DateTime.fromJSDate(new Date(now), { zone })
    .plus({ days: 1 }).startOf("day")
    .set({ hour, minute, second: 0, millisecond: 0 }).toUTC().toJSDate();
}

function journeyReminderPayloadV1(deliveryId) {
  const id = "journey_pending_" + String(deliveryId);
  return {
    title: "Tu inicio está pendiente",
    body: "Tenés etapas por completar. Retomá tu recorrido cuando puedas.",
    kind: "journey",
    url: "/#nu-notice=journey",
    notificationId: id,
    tag: id
  };
}

function retryJourneyDelayMsV1(attempt) {
  return Math.min(60000 * 2 ** Math.max(0, Number(attempt) - 1), 3600000);
}

function createJourneyRemindersV1({ pool, withTransaction, DateTime, webpush,
    isPushConfigured, classifyPushError, logError = console.error }) {
  let running = false;

  async function syncProgress(input) {
    const { userId, completed, started } = parseJourneyProgressV1(input);
    const now = new Date();
    return withTransaction(async client => {
      const user = await client.query(
        "SELECT timezone, notification_time FROM users WHERE id = $1 FOR UPDATE",
        [userId]
      );
      if (!user.rowCount) {
        const error = new Error("Usuario no encontrado.");
        error.status = 404;
        throw error;
      }
      const { timezone, notification_time: time } = user.rows[0];
      const next = nextJourneyReminderAtV1(DateTime, now, timezone, time);
      const existing = await client.query(
        "SELECT * FROM journey_reminder_states WHERE user_id = $1 FOR UPDATE",
        [userId]
      );
      let state = existing.rows[0];
      if (!state && !started && completed === 0) {
        return { completed: 0, remindNow: false };
      }
      if (!state) {
        const inserted = await client.query(
          "INSERT INTO journey_reminder_states (user_id, completed_tasks, revision, next_reminder_at) " +
          "VALUES ($1, $2, 1, $3) RETURNING *",
          [userId, completed, completed < JOURNEY_TASK_COUNT_V1 ? next : null]
        );
        state = inserted.rows[0];
      } else if (completed > Number(state.completed_tasks)) {
        const updated = await client.query(
          "UPDATE journey_reminder_states SET completed_tasks = $2, revision = revision + 1, " +
          "next_reminder_at = $3, updated_at = NOW() WHERE user_id = $1 RETURNING *",
          [userId, completed, completed < JOURNEY_TASK_COUNT_V1 ? next : null]
        );
        state = updated.rows[0];
        await client.query(
          "UPDATE journey_reminder_deliveries SET status = 'cancelled', updated_at = NOW() " +
          "WHERE user_id = $1 AND revision <> $2 AND status IN ('pending','retryable','processing')",
          [userId, state.revision]
        );
      }

      // Si no hay push disponible en este dispositivo/cuenta, ofrecer un aviso
      // dentro de la app al volver a abrirla. Se consume una sola vez por día.
      let remindNow = false;
      if (state.next_reminder_at && new Date(state.next_reminder_at) <= now) {
        const subscriptions = await client.query(
          "SELECT 1 FROM push_subscriptions WHERE user_id = $1 LIMIT 1", [userId]
        );
        if (!isPushConfigured() || !subscriptions.rowCount) {
          await client.query(
            "UPDATE journey_reminder_states SET next_reminder_at = $2, updated_at = NOW() WHERE user_id = $1",
            [userId, next]
          );
          remindNow = true;
        }
      }
      return { completed: Number(state.completed_tasks), remindNow };
    });
  }

  async function handleProgress(req, res, next) {
    try {
      const result = await syncProgress(req.body || {});
      res.set("Cache-Control", "no-store").json({ ok: true, ...result });
    } catch (error) { next(error); }
  }

  async function enqueueDue() {
    await withTransaction(async client => {
      const due = await client.query(
        "SELECT s.user_id, s.revision, s.next_reminder_at, u.timezone, u.notification_time " +
        "FROM journey_reminder_states s JOIN users u ON u.id = s.user_id " +
        "WHERE s.next_reminder_at <= NOW() AND s.completed_tasks < $1 " +
        "AND EXISTS (SELECT 1 FROM push_subscriptions p WHERE p.user_id = s.user_id) " +
        "ORDER BY s.next_reminder_at LIMIT 200 FOR UPDATE OF s SKIP LOCKED",
        [JOURNEY_TASK_COUNT_V1]
      );
      const now = new Date();
      for (const state of due.rows) {
        await client.query(
          "INSERT INTO journey_reminder_deliveries (user_id, subscription_id, revision, scheduled_for) " +
          "SELECT $1, p.id, $2, $3 FROM push_subscriptions p WHERE p.user_id = $1 " +
          "ON CONFLICT (user_id, subscription_id, scheduled_for) DO NOTHING",
          [state.user_id, state.revision, state.next_reminder_at]
        );
        const next = nextJourneyReminderAtV1(DateTime, now, state.timezone, state.notification_time);
        await client.query(
          "UPDATE journey_reminder_states SET next_reminder_at = $2, updated_at = NOW() WHERE user_id = $1",
          [state.user_id, next]
        );
      }
    });
  }

  async function claimDeliveries() {
    const result = await pool.query(
      "WITH candidates AS (" +
      " SELECT d.id FROM journey_reminder_deliveries d " +
      " JOIN journey_reminder_states s ON s.user_id = d.user_id AND s.revision = d.revision " +
      " JOIN push_subscriptions p ON p.id = d.subscription_id AND p.user_id = d.user_id " +
      " WHERE s.completed_tasks < $1 AND d.attempts < $2 AND (" +
      " (d.status IN ('pending','retryable') AND d.next_attempt_at <= NOW()) OR " +
      " (d.status = 'processing' AND d.processing_at < NOW() - INTERVAL '5 minutes')) " +
      " ORDER BY d.next_attempt_at LIMIT 10 FOR UPDATE OF d SKIP LOCKED" +
      ") UPDATE journey_reminder_deliveries d SET status = 'processing', " +
      " attempts = d.attempts + 1, processing_at = NOW(), updated_at = NOW() " +
      " FROM candidates c WHERE d.id = c.id RETURNING d.id, d.attempts",
      [JOURNEY_TASK_COUNT_V1, MAX_ATTEMPTS]
    );
    return result.rows;
  }

  async function deliver(job) {
    const current = await pool.query(
      "SELECT p.subscription FROM journey_reminder_deliveries d " +
      "JOIN journey_reminder_states s ON s.user_id = d.user_id AND s.revision = d.revision " +
      "JOIN push_subscriptions p ON p.id = d.subscription_id AND p.user_id = d.user_id " +
      "WHERE d.id = $1 AND d.status = 'processing' AND d.attempts = $2 AND s.completed_tasks < $3",
      [job.id, job.attempts, JOURNEY_TASK_COUNT_V1]
    );
    if (!current.rowCount) return;
    try {
      await webpush.sendNotification(
        current.rows[0].subscription, JSON.stringify(journeyReminderPayloadV1(job.id)),
        { timeout: 15000 }
      );
      await pool.query(
        "UPDATE journey_reminder_deliveries SET status = 'sent', sent_at = NOW(), " +
        "processing_at = NULL, updated_at = NOW() WHERE id = $1 AND status = 'processing' AND attempts = $2",
        [job.id, job.attempts]
      );
    } catch (error) {
      const kind = classifyPushError(error).kind;
      if (kind === "expired") {
        await pool.query(
          "DELETE FROM push_subscriptions WHERE id = (SELECT subscription_id FROM journey_reminder_deliveries " +
          "WHERE id = $1 AND status = 'processing' AND attempts = $2)",
          [job.id, job.attempts]
        );
        return;
      }
      const retry = ["retryable", "configuration"].includes(kind) && job.attempts < MAX_ATTEMPTS;
      await pool.query(
        "UPDATE journey_reminder_deliveries SET status = $3, processing_at = NULL, " +
        "next_attempt_at = NOW() + ($4 * INTERVAL '1 millisecond'), updated_at = NOW() " +
        "WHERE id = $1 AND status = 'processing' AND attempts = $2",
        [job.id, job.attempts, retry ? "retryable" : "permanent", retryJourneyDelayMsV1(job.attempts)]
      );
    }
  }

  async function run() {
    if (!pool || !isPushConfigured() || running) return;
    running = true;
    try {
      await enqueueDue();
      // Recupera trabajos agotados después de una interrupción.
      await pool.query(
        "UPDATE journey_reminder_deliveries SET status = 'permanent', processing_at = NULL, updated_at = NOW() " +
        "WHERE status = 'processing' AND attempts >= $1 AND processing_at < NOW() - INTERVAL '5 minutes'",
        [MAX_ATTEMPTS]
      );
      for (let round = 0; round < 5; round++) {
        const jobs = await claimDeliveries();
        if (!jobs.length) break;
        await Promise.all(jobs.map(deliver));
      }
    } catch (error) {
      logError("[journey-reminders] No se pudieron procesar los avisos.", error.message);
    } finally { running = false; }
  }

  return { handleProgress, syncProgress, run };
}

module.exports = {
  JOURNEY_TASK_COUNT_V1, parseJourneyProgressV1, nextJourneyReminderAtV1,
  journeyReminderPayloadV1, retryJourneyDelayMsV1, createJourneyRemindersV1
};
