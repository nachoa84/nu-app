"use strict";
const { randomUUID } = require("node:crypto");

// IDs compartidos con las colecciones existentes. La fecha de inicio es local.
const CONTENT = Object.freeze({
  "collagen-30": ["Collagen+", 30], "lumispa-10": ["LumiSpa", 10],
  "wellspa-10": ["WellSpa", 10], "galvanicspa-10": ["Galvanic Spa", 10],
  "colageno-10": ["Colágeno", 10], "lifepak-5": ["LifePak", 5],
  "lifepak-elements-5": ["LifePak Elements", 5], "nubi-10": ["NuBi", 10],
  "omega-10": ["Optimum Omega", 10], "prysm-5": ["Prysm iO", 5],
  "collagen/es": ["Collagen+ · España", 10], "collagen/pt": ["Collagen+ · Portugal", 7],
  "collagen/it": ["Collagen+ · Italia", 10], "lumispa/it": ["LumiSpa · Italia", 10],
  "lumispa-collagen/es": ["LumiSpa + Colágeno · España", 7],
  "lumispa-boost/ar": ["LumiSpa + Boost", 5]
});
const DAY = 86400000;
function localParts(now, zone) {
  const format = timeZone => new Intl.DateTimeFormat("en-CA", {
    timeZone, year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit",
    minute:"2-digit", hourCycle:"h23"
  }).formatToParts(new Date(now));
  let parts;
  try { parts = format(zone || "UTC"); } catch { parts = format("UTC"); }
  const p = Object.fromEntries(parts.map(x => [x.type, x.value]));
  return { date: p.year + "-" + p.month + "-" + p.day, minutes: Number(p.hour)*60 + Number(p.minute) };
}
function shiftDate(date, days) {
  return new Date(Date.parse(date + "T00:00:00Z") + days * DAY).toISOString().slice(0,10);
}
function calendarPosition(start, today, total) {
  const elapsed = Math.max(0, Math.floor((Date.parse(today+"T00:00:00Z") - Date.parse(start+"T00:00:00Z")) / DAY));
  return { day: elapsed % total + 1, allAvailable: elapsed >= total - 1 };
}
function reminderDue(previousDates, today) {
  // Sólo cuentan días consecutivos con entrega y sin apertura registrada.
  const byDate = new Map(previousDates.map(row => [String(row.date).slice(0,10), row.opened]));
  let count = 1;
  while (count < 366 && byDate.has(shiftDate(today, -count)) && !byDate.get(shiftDate(today, -count))) count++;
  return count % 3 === 0;
}
function contentRoute(id, day, receipt) {
  return "/#nu-content=" + encodeURIComponent(JSON.stringify({id, day, receipt}));
}
function noticeCopy(id, name, day, remind) {
  if (id.endsWith("/it")) return {
    title:remind ? "È il momento di pubblicare · "+name : name+" · Giorno "+day,
    body:remind ? "Non apri gli avvisi da tre giorni. Condividi il contenuto di oggi."
      : "Il contenuto del giorno "+day+" è pronto da condividere."
  };
  if (id.endsWith("/pt")) return {
    title:remind ? "Hora de publicar · "+name : name+" · Dia "+day,
    body:remind ? "Faz três dias que não abre os avisos. Compartilhe o conteúdo de hoje."
      : "O conteúdo do dia "+day+" está disponível para publicar."
  };
  return {
    title:remind ? "Es momento de publicar · "+name : name+" · Día "+day,
    body:remind ? "Hace tres días que no abrís los avisos. Entrá y compartí el contenido de hoy."
      : "Tu contenido del día "+day+" está disponible para publicar."
  };
}
function createContentCalendar({pool, withTransaction, webpush, isPushConfigured, logError = console.error}) {
  let running = false, migrated = false;
  function valid(id) { return Object.hasOwn(CONTENT, id); }
  async function ensureUser(client, userId) {
    const r = await client.query("SELECT timezone FROM users WHERE id=$1 FOR UPDATE", [userId]);
    if (!r.rowCount) { const e = new Error("Usuario no encontrado."); e.status=404; throw e; }
    return r.rows[0].timezone;
  }
  async function state(client, userId, id, zone, start = false) {
    const today = localParts(Date.now(), zone).date;
    let result = await client.query("SELECT start_date::text AS start FROM content_calendar WHERE user_id=$1 AND content_id=$2", [userId,id]);
    if (!result.rowCount && start) {
      // Conserva el día anterior al cambio y desbloquea todo si ya hubo una vuelta.
      const legacy = await client.query(`
        SELECT current_day AS day, cycle > 1 AS repeated FROM users WHERE id=$1 AND $2='collagen-30'
        UNION ALL
        SELECT current_day, false FROM product_routine_states WHERE user_id=$1 AND routine_id=$2
        UNION ALL
        SELECT current_day, cycle > 1 FROM routine_replay_states WHERE user_id=$1 AND routine_id=$2
      `, [userId,id]);
      const completed = await client.query(`
        SELECT 1 FROM day_progress WHERE user_id=$1 AND $2='collagen-30' AND day=$3 AND completed_at IS NOT NULL
        UNION ALL
        SELECT 1 FROM product_routine_day_progress WHERE user_id=$1 AND routine_id=$2 AND day=$3 AND completed_at IS NOT NULL
        UNION ALL
        SELECT 1 FROM routine_replay_states WHERE user_id=$1 AND routine_id=$2 AND (cycle > 1 OR completed_days ? $3::text)
        LIMIT 1
      `, [userId,id,CONTENT[id][1]]);
      // Para la vuelta actual se prefiere el estado de replay.
      const last = legacy.rows.at(-1);
      const day = Math.max(1, Math.min(CONTENT[id][1], Number(last?.day || 1)));
      const startDate = shiftDate(today, completed.rowCount || last?.repeated ? -CONTENT[id][1] - (day-1) : -(day-1));
      await client.query("INSERT INTO content_calendar(user_id,content_id,start_date) VALUES($1,$2,$3) ON CONFLICT DO NOTHING", [userId,id,startDate]);
      result = await client.query("SELECT start_date::text AS start FROM content_calendar WHERE user_id=$1 AND content_id=$2", [userId,id]);
    }
    if (!result.rowCount) return null;
    return {...calendarPosition(result.rows[0].start, today, CONTENT[id][1]), total:CONTENT[id][1]};
  }
  async function open(req,res,next) {
    try {
      const userId=String(req.body.userId || ""), id=String(req.body.id || "");
      if (!userId || !valid(id)) return res.status(400).json({error:"Contenido no válido."});
      const value=await withTransaction(async client => {
        const zone=await ensureUser(client,userId);
        return state(client,userId,id,zone,true);
      });
      res.set("Cache-Control","no-store").json(value);
    } catch(e) { next(e); }
  }
  async function opened(req,res,next) {
    try {
      const userId=String(req.body.userId || ""), receipt=String(req.body.receipt || "");
      if (!/^[0-9a-f-]{36}$/i.test(receipt) || !userId) return res.sendStatus(400);
      await pool.query("UPDATE content_notice_jobs SET opened_at=COALESCE(opened_at,NOW()) WHERE id=$1 AND user_id=$2", [receipt,userId]);
      res.sendStatus(204);
    } catch(e) { next(e); }
  }
  async function scheduleAnnouncement(req,res,next) {
    try {
      // La ruta se protege con el secreto del cron en server.js.
      const {safeCallUrl}=require("./notification-visual-v1");
      const {kind,title,body,startsAt,callUrl}=req.body || {};
      const time=Date.parse(startsAt);
      if (!["call","update"].includes(kind) || typeof title!=="string" || !title.trim() ||
          typeof body!=="string" || !body.trim() || !Number.isFinite(time) || time<=Date.now() ||
          (kind==="call" && !safeCallUrl(callUrl))) return res.status(400).json({error:"Aviso inválido."});
      const id=randomUUID(), due=new Date(time-(kind==="call" ? 300000 : 0));
      await pool.query(`INSERT INTO content_announcements(id,kind,title,body,call_url,scheduled_at,starts_at)
        VALUES($1,$2,$3,$4,$5,$6,$7)`, [id,kind,title.slice(0,120),body.slice(0,600),
        kind==="call" ? safeCallUrl(callUrl) : null,due,new Date(time)]);
      res.status(201).json({id,scheduledAt:due.toISOString()});
    } catch(e) { next(e); }
  }
  async function enqueueAnnouncements() {
    await withTransaction(async client => {
      const due=await client.query(`SELECT * FROM content_announcements
        WHERE processed_at IS NULL AND scheduled_at<=NOW()
        ORDER BY scheduled_at LIMIT 50 FOR UPDATE SKIP LOCKED`);
      for (const a of due.rows) {
        if (a.kind!=="call" || new Date(a.starts_at).getTime()>Date.now()) {
          const users=await client.query("SELECT DISTINCT user_id FROM push_subscriptions");
          for (const {user_id:userId} of users.rows) {
            const jobId=randomUUID();
            await client.query(`INSERT INTO content_notice_jobs
              (id,user_id,content_id,local_date,day,title,body,payload)
              VALUES($1,$2,$3,$4,1,$5,$6,$7::jsonb) ON CONFLICT DO NOTHING`,
              [jobId,userId,"announcement:"+a.id,new Date(a.scheduled_at).toISOString().slice(0,10),
                a.title,a.body,JSON.stringify({kind:a.kind,url:a.call_url || "/",
                  expiresAt:a.kind==="call" ? new Date(a.starts_at).toISOString() : null})]);
            await client.query(`INSERT INTO content_notice_deliveries(job_id,subscription_id)
              SELECT $1,id FROM push_subscriptions WHERE user_id=$2 ON CONFLICT DO NOTHING`, [jobId,userId]);
          }
        }
        await client.query("UPDATE content_announcements SET processed_at=NOW() WHERE id=$1",[a.id]);
      }
    });
  }
  async function migrate() {
    // Sólo perfiles con actividad anterior. Los estados precreados sin actividad quedan sin iniciar.
    const rows=await pool.query(`
      SELECT DISTINCT user_id, content_id FROM (
        SELECT user_id, 'collagen-30' AS content_id FROM day_progress
        UNION ALL SELECT user_id, routine_id FROM product_routine_day_progress
        UNION ALL SELECT user_id, routine_id FROM routine_replay_states
          WHERE current_day > 1 OR cycle > 1 OR jsonb_array_length(completed_days) > 0
      ) active
      WHERE NOT EXISTS (SELECT 1 FROM content_calendar c
        WHERE c.user_id=active.user_id AND c.content_id=active.content_id)
    `);
    let index=0;
    await Promise.all(Array.from({length:8},async () => {
      while (index<rows.rows.length) {
        const row=rows.rows[index++];
        if (!valid(row.content_id)) continue;
        await withTransaction(async client => {
          const zone=await ensureUser(client,row.user_id);
          await state(client,row.user_id,row.content_id,zone,true);
        });
      }
    }));
    migrated=true;
  }
  async function enqueue() {
    const rows=await pool.query(`SELECT c.user_id,c.content_id,c.start_date::text AS start,u.timezone
      FROM content_calendar c JOIN users u ON u.id=c.user_id
      LEFT JOIN pg_timezone_names z ON z.name=u.timezone
      CROSS JOIN LATERAL (SELECT timezone(COALESCE(z.name,'UTC'),NOW()) AS local_now) t
      WHERE t.local_now::time >= TIME '07:00' AND t.local_now::date > c.start_date
        AND EXISTS (SELECT 1 FROM push_subscriptions p WHERE p.user_id=c.user_id)
        AND NOT EXISTS (SELECT 1 FROM content_notice_jobs j WHERE j.user_id=c.user_id
          AND j.content_id=c.content_id AND j.local_date=t.local_now::date)`);
    const now=Date.now();
    for (const row of rows.rows) {
      if (!valid(row.content_id)) continue;
      const local=localParts(now,row.timezone);
      // El primer día se abre al iniciar el contenido. El primer aviso llega al día siguiente.
      if (local.minutes < 420 || local.date <= row.start) continue;
      const [name,total]=CONTENT[row.content_id];
      const {day}=calendarPosition(row.start,local.date,total);
      await withTransaction(async client => {
        const prior=await client.query(`SELECT local_date::text AS date,opened_at IS NOT NULL AS opened
          FROM content_notice_jobs j WHERE user_id=$1 AND content_id=$2 AND local_date<$3
          AND EXISTS (SELECT 1 FROM content_notice_deliveries d WHERE d.job_id=j.id AND d.status='sent')
          ORDER BY local_date DESC LIMIT 366`, [row.user_id,row.content_id,local.date]);
        const remind=reminderDue(prior.rows,local.date);
        const copy=noticeCopy(row.content_id,name,day,remind);
        const inserted=await client.query(`INSERT INTO content_notice_jobs
          (id,user_id,content_id,local_date,day,title,body) VALUES($1,$2,$3,$4,$5,$6,$7)
          ON CONFLICT(user_id,content_id,local_date) DO NOTHING RETURNING id`,
          [randomUUID(),row.user_id,row.content_id,local.date,day,copy.title,copy.body]);
        if (inserted.rowCount) await client.query(`INSERT INTO content_notice_deliveries(job_id,subscription_id)
          SELECT $1,id FROM push_subscriptions WHERE user_id=$2 ON CONFLICT DO NOTHING`, [inserted.rows[0].id,row.user_id]);
      });
    }
  }
  async function deliver() {
    for (let round=0; round<5; round++) {
      const jobs=await pool.query(`WITH claimed AS (
        SELECT job_id,subscription_id FROM content_notice_deliveries
        WHERE attempts<5 AND ((status IN ('pending','retry') AND next_attempt_at<=NOW())
          OR (status='processing' AND next_attempt_at<=NOW()))
        ORDER BY next_attempt_at LIMIT 50 FOR UPDATE SKIP LOCKED
      ) UPDATE content_notice_deliveries d SET status='processing',attempts=d.attempts+1,
        next_attempt_at=NOW()+INTERVAL '5 minutes' FROM claimed c
        WHERE d.job_id=c.job_id AND d.subscription_id=c.subscription_id
        RETURNING d.job_id,d.subscription_id,d.attempts`);
      if (!jobs.rowCount) break;
      await Promise.all(jobs.rows.map(async job => {
        const result=await pool.query(`SELECT j.content_id,j.day,j.title,j.body,j.payload,p.subscription
          FROM content_notice_jobs j JOIN push_subscriptions p ON p.user_id=j.user_id
          WHERE j.id=$1 AND p.id=$2`, [job.job_id,job.subscription_id]);
        let status="sent";
        try {
          if (!result.rowCount || (result.rows[0]?.payload?.expiresAt &&
              Date.parse(result.rows[0].payload.expiresAt)<=Date.now())) status="permanent";
          else {
            const r=result.rows[0];
            await webpush.sendNotification(r.subscription,JSON.stringify({
              kind:r.payload?.kind || "content",title:r.title,body:r.body,
              url:r.payload?.url || contentRoute(r.content_id,r.day,job.job_id),tag:"content_"+job.job_id
            }),{timeout:15000});
          }
        } catch(e) {
          if (e.statusCode===404 || e.statusCode===410) {
            status="permanent";
            await pool.query("DELETE FROM push_subscriptions WHERE id=$1", [job.subscription_id]);
          } else status=job.attempts>=5 ? "permanent" : "retry";
        }
        await pool.query(`UPDATE content_notice_deliveries SET status=$4,
          next_attempt_at=NOW()+($5 * INTERVAL '1 minute')
          WHERE job_id=$1 AND subscription_id=$2 AND attempts=$3`,
          [job.job_id,job.subscription_id,job.attempts,status,Math.min(60,2**job.attempts)]);
      }));
    }
  }
  async function run() {
    if (!pool || running) return;
    running=true;
    try {
      if (!migrated) await migrate();
      if (!isPushConfigured()) return;
      await enqueue(); await enqueueAnnouncements(); await deliver();
    } catch(e) { logError("[content-calendar]",e.message); }
    finally { running=false; }
  }
  return {open,opened,run,scheduleAnnouncement};
}
module.exports={CONTENT,localParts,shiftDate,calendarPosition,reminderDue,contentRoute,createContentCalendar};
