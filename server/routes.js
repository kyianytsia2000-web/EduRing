// server/routes.js
// Ті самі маршрути, що й routes/api-eduring.js на сервері платформи —
// авторизація прибрана (єдиний користувач — той, хто фізично за
// ноутбуком), а SQL замінено на прямі операції з JSON-станом (server/db.js).
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const https = require('https');
const crypto = require('crypto');
const { readVacation, expireVacation, ymd } = require('./vacation');

function createEduringRouter(dbHandle, soundsDir, updater) {
  const { state, save, nextId } = dbHandle;
  if (!fs.existsSync(soundsDir)) fs.mkdirSync(soundsDir, { recursive: true });

  const upload = multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => cb(null, soundsDir),
      filename: (req, file, cb) => cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${path.extname(file.originalname)}`),
    }),
    limits: { fileSize: 15 * 1024 * 1024 },
    fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith('audio/')),
  });

  const router = express.Router();

  // ─── Пароль на правки ───────────────────────────────────────────────
  // Пароль зберігається лише як хеш scrypt (settings.password_hash у
  // eduring-data.json). Якщо пароль встановлено, усі запити, що щось
  // змінюють (усе, окрім GET), потребують токена розблокування в заголовку
  // X-Eduring-Token. Токен живе 10 хвилин після останньої дії.
  // Скидання забутого пароля: закрити додаток і видалити рядок
  // "password_hash" у розділі "settings" файлу eduring-data.json.
  const UNLOCK_TTL_MS = 10 * 60 * 1000;
  const MAX_FAILS = 5;
  const FAIL_LOCK_MS = 30 * 1000;
  const sessions = new Map(); // token -> expiresAt
  let failCount = 0;
  let failLockedUntil = 0;

  function hashPassword(pw) {
    const salt = crypto.randomBytes(16);
    const hash = crypto.scryptSync(pw, salt, 64);
    return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
  }
  function verifyPassword(pw, stored) {
    try {
      const [, saltHex, hashHex] = String(stored).split('$');
      const expected = Buffer.from(hashHex, 'hex');
      const actual = crypto.scryptSync(pw, Buffer.from(saltHex, 'hex'), expected.length);
      return crypto.timingSafeEqual(actual, expected);
    } catch { return false; }
  }
  const hasPassword = () => !!state.settings.password_hash;
  function cleanupSessions() {
    const now = Date.now();
    for (const [t, exp] of sessions) if (exp <= now) sessions.delete(t);
  }
  function tokenValid(token, touch) {
    cleanupSessions();
    if (!token || !sessions.has(token)) return false;
    if (touch) sessions.set(token, Date.now() + UNLOCK_TTL_MS);
    return true;
  }
  function newSession() {
    const token = crypto.randomBytes(24).toString('hex');
    sessions.set(token, Date.now() + UNLOCK_TTL_MS);
    return token;
  }

  router.get('/auth/status', (req, res) => {
    res.json({
      hasPassword: hasPassword(),
      unlocked: !hasPassword() || tokenValid(req.get('x-eduring-token'), false),
      ttlMs: UNLOCK_TTL_MS,
    });
  });

  router.post('/auth/unlock', (req, res) => {
    if (!hasPassword()) return res.json({ token: null, ttlMs: UNLOCK_TTL_MS });
    const wait = failLockedUntil - Date.now();
    if (wait > 0) return res.status(429).json({ error: `Забагато спроб. Зачекайте ${Math.ceil(wait / 1000)} с`, retryAfterMs: wait });
    const { password } = req.body || {};
    if (typeof password === 'string' && verifyPassword(password, state.settings.password_hash)) {
      failCount = 0;
      return res.json({ token: newSession(), ttlMs: UNLOCK_TTL_MS });
    }
    failCount += 1;
    if (failCount >= MAX_FAILS) { failCount = 0; failLockedUntil = Date.now() + FAIL_LOCK_MS; }
    res.status(401).json({ error: 'Невірний пароль', code: 'BAD_PASSWORD' });
  });

  router.post('/auth/lock', (req, res) => {
    sessions.delete(req.get('x-eduring-token'));
    res.json({ ok: true });
  });

  router.put('/auth/password', (req, res) => {
    if (hasPassword() && !tokenValid(req.get('x-eduring-token'), true)) {
      return res.status(401).json({ error: 'Потрібен пароль', code: 'LOCKED' });
    }
    const pw = (req.body && typeof req.body.newPassword === 'string') ? req.body.newPassword : '';
    sessions.clear();
    if (pw === '') {
      delete state.settings.password_hash;
      save();
      return res.json({ hasPassword: false, token: null, ttlMs: UNLOCK_TTL_MS });
    }
    if (pw.length < 4) return res.status(400).json({ error: 'Пароль має містити щонайменше 4 символи' });
    if (pw.length > 128) return res.status(400).json({ error: 'Пароль задовгий' });
    state.settings.password_hash = hashPassword(pw);
    save();
    res.json({ hasPassword: true, token: newSession(), ttlMs: UNLOCK_TTL_MS });
  });

  // ─── Оновлення програми ─────────────────────────────────────────────
  // Перегляд стану, «Перевірити зараз», «Відкласти оновлення» й «Пропустити
  // оновлення» доступні без пароля (смужку бачать усі, і прибрати її може
  // будь-хто). «Оновити» та вимкнення перевірки потребують пароля, якщо він є,
  // бо оновлення закриває програму на час встановлення.
  function requireUnlock(req, res, next) {
    if (!hasPassword() || tokenValid(req.get('x-eduring-token'), true)) return next();
    res.status(401).json({ error: 'Потрібен пароль', code: 'LOCKED' });
  }
  const NO_UPDATER = { configured: false, enabled: false, current: '', portable: false, phase: 'idle', progress: 0, lastCheck: 0, ready: null, visible: false, postponedUntil: 0, skipped: '' };
  router.get('/update', (req, res) => res.json(updater ? updater.getStatus() : NO_UPDATER));
  router.post('/update/check', async (req, res) => {
    if (!updater) return res.json(NO_UPDATER);
    res.json(await updater.check({ force: true }));
  });
  router.post('/update/postpone', (req, res) => res.json(updater ? updater.postpone() : NO_UPDATER));
  router.post('/update/skip', (req, res) => res.json(updater ? updater.skip() : NO_UPDATER));
  router.put('/update/enabled', requireUnlock, (req, res) => {
    if (!updater) return res.json(NO_UPDATER);
    res.json(updater.setEnabled(!!(req.body && req.body.enabled)));
  });
  router.post('/update/install', requireUnlock, (req, res) => {
    if (!updater) return res.status(400).json({ error: 'Оновлення недоступне' });
    try { res.json(updater.install()); }
    catch (e) { res.status(400).json({ error: e.message || 'Не вдалося оновити' }); }
  });

  // Усе, що змінює дані, закрите паролем (якщо він встановлений).
  router.use((req, res, next) => {
    if (req.method === 'GET' || req.method === 'HEAD') return next();
    if (req.path.startsWith('/auth/')) return next();
    if (/^\/update\/(check|postpone|skip|enabled|install)$/.test(req.path)) return next(); // свої правила вище
    if (req.path === '/onboarding') return next(); // лише стан підказок, пароль не потрібен
    if (!hasPassword()) return next();
    if (tokenValid(req.get('x-eduring-token'), true)) return next();
    res.status(401).json({ error: 'Потрібен пароль', code: 'LOCKED' });
  });

  // ─── Навчання при першому запуску ───────────────────────────────────
  // Стан зберігається в settings.onboarding (JSON): { active, steps: { id: 'done'|'skipped' } }.
  // Навчання вмикається лише у свіжій установці. Якщо в програмі вже є звуки,
  // уроки, сповіщення чи пароль, воно не з'являється й не повертається.
  function readOnboarding() {
    let ob = null;
    try { ob = state.settings.onboarding ? JSON.parse(state.settings.onboarding) : null; } catch { ob = null; }
    if (!ob || typeof ob !== 'object') {
      const used = state.sounds.length || state.slots.length || state.silenceMoments.length || state.specialAlerts.length
        || state.settings.password_hash || state.settings.alert_enabled === '1' || state.settings.alert_oblast_uid;
      ob = { active: !used, steps: {} };
      state.settings.onboarding = JSON.stringify(ob);
      save();
    }
    return { active: !!ob.active, steps: ob.steps && typeof ob.steps === 'object' ? ob.steps : {} };
  }
  // Відкрита дія (без пароля): змінює лише стан підказок.
  router.put('/onboarding', (req, res) => {
    const ob = readOnboarding();
    const { step, status, hide } = req.body || {};
    if (hide) ob.active = false;
    if (step !== undefined) {
      if (!/^[a-z_]{1,30}$/.test(String(step)) || !['done', 'skipped'].includes(status)) return res.status(400).json({ error: 'Невірний крок' });
      ob.steps[step] = status;
    }
    state.settings.onboarding = JSON.stringify(ob);
    save();
    res.json(ob);
  });

  router.get('/me', (req, res) => res.json({ role: 'admin', fullName: 'Локальний режим' }));

  router.get('/state', (req, res) => {
    if (expireVacation(state.settings, new Date())) save();
    const schedulesById = {};
    [...state.schedules].sort((a, b) => a.sortOrder - b.sortOrder).forEach((s) => { schedulesById[s.id] = { id: s.id, name: s.name, color: s.color, slots: [] }; });
    [...state.slots].sort((a, b) => a.sortOrder - b.sortOrder).forEach((sl) => {
      if (!schedulesById[sl.scheduleId]) return;
      schedulesById[sl.scheduleId].slots.push({
        id: sl.id, label: sl.label, startTime: sl.startTime, endTime: sl.endTime, shift: sl.shift || 1,
        soundId: sl.soundId, enabled: !!sl.enabled, startSound: !!sl.startSound, endSound: !!sl.endSound,
      });
    });
    res.json({
      schedules: schedulesById,
      weekTemplate: state.weekTemplate,
      silenceMoments: [...state.silenceMoments].sort((a, b) => a.time.localeCompare(b.time)),
      specialAlerts: [...state.specialAlerts].sort((a, b) => a.time.localeCompare(b.time)),
      sounds: state.sounds.map((s) => ({ id: s.id, name: s.name, url: `/api/eduring/sounds/${s.id}/file`, category: s.category })),
      globalEnabled: state.settings.global_enabled === '1',
      onboarding: readOnboarding(),
      vacation: readVacation(state.settings),
      autoSchedule: state.settings.auto_schedule === '1',
      activeScheduleId: state.settings.active_schedule_id || null,
      alertSettings: {
        enabled: state.settings.alert_enabled === '1',
        oblastUid: state.settings.alert_oblast_uid || null,
        raionUid: state.settings.alert_raion_uid || null,
        soundId: state.settings.alert_sound_id || null,
        endSoundId: state.settings.alert_end_sound_id || null,
        tokenSaved: !!state.settings.alert_api_token,
      },
    });
  });

  router.post('/schedules', (req, res) => {
    const { name, color } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: 'Назва обовʼязкова' });
    const id = 'sch_' + Math.random().toString(36).slice(2, 9);
    const maxOrder = state.schedules.reduce((m, s) => Math.max(m, s.sortOrder), -1);
    state.schedules.push({ id, name: name.trim(), color: color || '#8b5cf6', sortOrder: maxOrder + 1 });
    save();
    res.json({ id });
  });
  router.put('/schedules/:id', (req, res) => {
    const sch = state.schedules.find((s) => s.id === req.params.id);
    if (!sch) return res.status(404).json({ error: 'Не знайдено' });
    const { name, color } = req.body;
    if (name) sch.name = name;
    if (color) sch.color = color;
    save();
    res.json({ ok: true });
  });
  router.delete('/schedules/:id', (req, res) => {
    state.schedules = state.schedules.filter((s) => s.id !== req.params.id);
    state.slots = state.slots.filter((sl) => sl.scheduleId !== req.params.id);
    Object.values(state.weekTemplate).forEach((w) => { if (w.scheduleId === req.params.id) w.scheduleId = null; });
    if (state.settings.active_schedule_id === req.params.id) state.settings.active_schedule_id = '';
    save();
    res.json({ ok: true });
  });

  router.post('/schedules/:id/slots', (req, res) => {
    const { label, startTime, endTime, soundId, shift } = req.body;
    const maxOrder = state.slots.filter((s) => s.scheduleId === req.params.id).reduce((m, s) => Math.max(m, s.sortOrder), -1);
    const id = nextId('slot');
    state.slots.push({
      id, scheduleId: req.params.id, label: label || 'Новий урок', startTime: startTime || '09:00', endTime: endTime || '09:45',
      soundId: soundId || null, enabled: true, startSound: true, endSound: true, sortOrder: maxOrder + 1,
      shift: [1, 2, 3].includes(Number(shift)) ? Number(shift) : 1,
    });
    save();
    res.json({ id });
  });
  router.put('/slots/:id', (req, res) => {
    const slot = state.slots.find((s) => s.id === Number(req.params.id));
    if (!slot) return res.status(404).json({ error: 'Не знайдено' });
    const { label, startTime, endTime, soundId, enabled, startSound, endSound, shift } = req.body;
    if (shift !== undefined && [1, 2, 3].includes(Number(shift))) slot.shift = Number(shift);
    if (label !== undefined) slot.label = label;
    if (startTime !== undefined) slot.startTime = startTime;
    if (endTime !== undefined) slot.endTime = endTime;
    if (soundId !== undefined) slot.soundId = soundId;
    if (enabled !== undefined) slot.enabled = !!enabled;
    if (startSound !== undefined) slot.startSound = !!startSound;
    if (endSound !== undefined) slot.endSound = !!endSound;
    save();
    res.json({ ok: true });
  });
  router.delete('/slots/:id', (req, res) => {
    state.slots = state.slots.filter((s) => s.id !== Number(req.params.id));
    save();
    res.json({ ok: true });
  });
  router.put('/schedules/:id/reorder', (req, res) => {
    const { slotIds } = req.body;
    if (!Array.isArray(slotIds)) return res.status(400).json({ error: 'slotIds має бути масивом' });
    slotIds.forEach((id, i) => {
      const slot = state.slots.find((s) => s.id === Number(id) && s.scheduleId === req.params.id);
      if (slot) slot.sortOrder = i;
    });
    save();
    res.json({ ok: true });
  });

  router.put('/week/:dow', (req, res) => {
    const { scheduleId, isWorkday, shifts } = req.body;
    const dow = req.params.dow;
    const cur = state.weekTemplate[dow] || { scheduleId: null, isWorkday: true, shifts: [1, 2, 3] };
    state.weekTemplate[dow] = {
      scheduleId: scheduleId !== undefined ? (scheduleId || null) : cur.scheduleId,
      isWorkday: isWorkday !== undefined ? !!isWorkday : cur.isWorkday,
      shifts: Array.isArray(shifts) ? [...new Set(shifts.map(Number).filter((n) => [1, 2, 3].includes(n)))].sort() : (cur.shifts || [1, 2, 3]),
    };
    save();
    res.json({ ok: true });
  });
  router.post('/week/apply-all', (req, res) => {
    const { scheduleId } = req.body;
    if (!scheduleId) return res.status(400).json({ error: 'scheduleId обовʼязковий' });
    Object.keys(state.weekTemplate).forEach((dow) => {
      if (state.weekTemplate[dow].isWorkday) state.weekTemplate[dow].scheduleId = scheduleId;
    });
    save();
    res.json({ ok: true });
  });

  router.post('/silence', (req, res) => {
    const { label, time, soundId } = req.body;
    const id = nextId('silence');
    state.silenceMoments.push({ id, label: label || 'Хвилина мовчання', time: time || '09:00', soundId: soundId || null, enabled: true });
    save();
    res.json({ id });
  });
  router.put('/silence/:id', (req, res) => {
    const m = state.silenceMoments.find((x) => x.id === Number(req.params.id));
    if (!m) return res.status(404).json({ error: 'Не знайдено' });
    const { label, time, soundId, enabled } = req.body;
    if (label !== undefined) m.label = label;
    if (time !== undefined) m.time = time;
    if (soundId !== undefined) m.soundId = soundId;
    if (enabled !== undefined) m.enabled = !!enabled;
    save();
    res.json({ ok: true });
  });
  router.delete('/silence/:id', (req, res) => {
    state.silenceMoments = state.silenceMoments.filter((x) => x.id !== Number(req.params.id));
    save();
    res.json({ ok: true });
  });

  router.post('/special', (req, res) => {
    const { label, time, soundId } = req.body;
    const id = nextId('special');
    state.specialAlerts.push({ id, label: label || 'Спеціальне сповіщення', time: time || '09:00', soundId: soundId || null, enabled: true });
    save();
    res.json({ id });
  });
  router.put('/special/:id', (req, res) => {
    const a = state.specialAlerts.find((x) => x.id === Number(req.params.id));
    if (!a) return res.status(404).json({ error: 'Не знайдено' });
    const { label, time, soundId, enabled } = req.body;
    if (label !== undefined) a.label = label;
    if (time !== undefined) a.time = time;
    if (soundId !== undefined) a.soundId = soundId;
    if (enabled !== undefined) a.enabled = !!enabled;
    save();
    res.json({ ok: true });
  });
  router.delete('/special/:id', (req, res) => {
    state.specialAlerts = state.specialAlerts.filter((x) => x.id !== Number(req.params.id));
    save();
    res.json({ ok: true });
  });

  router.post('/sounds', upload.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'Файл не додано' });
    const category = req.body.category || 'bell';
    const name = req.body.name?.trim() || req.file.originalname.replace(/\.[^.]+$/, '');
    const id = nextId('sound');
    state.sounds.push({ id, name, filename: req.file.filename, category });
    save();
    res.json({ id, url: `/api/eduring/sounds/${id}/file` });
  });
  router.get('/sounds/:id/file', (req, res) => {
    const sound = state.sounds.find((s) => s.id === Number(req.params.id));
    if (!sound) return res.status(404).end();
    res.sendFile(path.join(soundsDir, sound.filename));
  });
  router.delete('/sounds/:id', (req, res) => {
    const sound = state.sounds.find((s) => s.id === Number(req.params.id));
    if (sound) {
      const filePath = path.join(soundsDir, sound.filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      state.sounds = state.sounds.filter((s) => s.id !== sound.id);
      state.slots.forEach((s) => { if (s.soundId === sound.id) s.soundId = null; });
      state.silenceMoments.forEach((m) => { if (m.soundId === sound.id) m.soundId = null; });
      state.specialAlerts.forEach((a) => { if (a.soundId === sound.id) a.soundId = null; });
      save();
    }
    res.json({ ok: true });
  });

  // Канікули: дзвінки за розкладом мовчать, решта сповіщень працює.
  // Дати необов'язкові: "з" вмикає режим у цей день, "по" (включно) вимикає наступного дня.
  router.put('/vacation', (req, res) => {
    const { enabled, from, to } = req.body || {};
    const okDate = (v) => v === null || v === undefined || v === '' || /^\d{4}-\d{2}-\d{2}$/.test(String(v));
    if (!okDate(from) || !okDate(to)) return res.status(400).json({ error: 'Невірна дата' });
    const f = from || '';
    const t = to || '';
    if (f && t && t < f) return res.status(400).json({ error: 'Дата «по» раніше за дату «з»' });
    if (enabled && t && t < ymd(new Date())) return res.status(400).json({ error: 'Дата «по» вже минула' });
    state.settings.vacation_enabled = enabled ? '1' : '0';
    state.settings.vacation_from = enabled ? f : '';
    state.settings.vacation_to = enabled ? t : '';
    save();
    res.json({ ok: true, vacation: readVacation(state.settings) });
  });

  router.put('/settings', (req, res) => {
    const { globalEnabled, autoSchedule, activeScheduleId } = req.body;
    if (globalEnabled !== undefined) state.settings.global_enabled = globalEnabled ? '1' : '0';
    if (autoSchedule !== undefined) state.settings.auto_schedule = autoSchedule ? '1' : '0';
    if (activeScheduleId !== undefined) state.settings.active_schedule_id = activeScheduleId;
    save();
    res.json({ ok: true });
  });

  // Тривога — виклик alerts.in.ua з ГОЛОВНОГО процесу Electron (Node,
  // не браузер) — жодних обмежень CORS. Працює, якщо є інтернет; якщо
  // немає — просто error у відповіді, решта додатка не залежить від цього.
  router.put('/alert-settings', (req, res) => {
    const { enabled, oblastUid, raionUid, soundId, endSoundId, apiToken, clearToken } = req.body;
    if (enabled !== undefined) state.settings.alert_enabled = enabled ? '1' : '0';
    if (oblastUid !== undefined) state.settings.alert_oblast_uid = oblastUid || '';
    if (raionUid !== undefined) state.settings.alert_raion_uid = raionUid || '';
    if (soundId !== undefined) state.settings.alert_sound_id = soundId || '';
    if (endSoundId !== undefined) state.settings.alert_end_sound_id = endSoundId || '';
    if (clearToken === true) state.settings.alert_api_token = '';
    else if (typeof apiToken === 'string' && apiToken.trim()) state.settings.alert_api_token = apiToken.trim();
    save();
    res.json({ ok: true });
  });

  // Electron 22 несе Node.js 16.17.1, у якому НЕМАЄ вбудованого fetch()
  // (з'явився лише в Node 18+) — тому тут навмисно вбудований модуль
  // https, а не fetch, який на платформі (сучасний Node) працює, а тут
  // мовчки падав би з ReferenceError.
  function httpsGetText(url) {
    return new Promise((resolve, reject) => {
      https.get(url, (res) => {
        if (res.statusCode < 200 || res.statusCode >= 300) {
          res.resume();
          return reject(new Error(`HTTP ${res.statusCode}`));
        }
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => resolve(data));
      }).on('error', reject);
    });
  }

  router.get('/alert-status', async (req, res) => {
    const enabled = state.settings.alert_enabled === '1';
    const token = state.settings.alert_api_token;
    const uid = state.settings.alert_raion_uid || state.settings.alert_oblast_uid;
    if (!enabled || !token || !uid) return res.json({ configured: false });

    try {
      // Офіційна документація (devs.alerts.in.ua): для ендпоінту з
      // конкретним {uid} відповідь — ОДИН символ у JSON-рядку (напр. "A"),
      // а НЕ довгий рядок по всіх областях, з якого треба вибирати позицію
      // за номером uid. Раніше код помилково робив text[Number(uid)] —
      // це для 2-3-значного uid завжди виходило за межі 3-символьного
      // рядка '"A"', тому "тривога" завжди виглядала вимкненою, хоч би
      // що реально відбувалось.
      const text = (await httpsGetText(`https://api.alerts.in.ua/v1/iot/active_air_raid_alerts/${uid}.json?token=${encodeURIComponent(token)}`)).trim();
      const status = JSON.parse(text); // "A" | "P" | "N"
      const active = status === 'A' || status === 'P';
      res.json({ configured: true, active, status, checkedAt: new Date().toISOString() });
    } catch (e) {
      res.status(502).json({ configured: true, error: 'Немає інтернету або alerts.in.ua недоступний: ' + e.message });
    }
  });

  return router;
}

module.exports = { createEduringRouter };
