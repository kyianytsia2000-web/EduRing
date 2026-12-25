// server/updater.js
// Оновлення програми без примусу.
//
// Як це працює:
//  - раз на добу (і при запуску, якщо давно не перевіряли) програма питає
//    GitHub, чи є новіший реліз у репозиторії, вказаному в update-config.json;
//  - якщо є, тихо завантажує файл у папку updates (в %APPDATA%\eduring-desktop);
//  - вікно показує смужку з кнопками «Пропустити оновлення», «Відкласти оновлення»,
//    «Оновити». Нічого не встановлюється саме, роботу дзвінків це не чіпає;
//  - немає інтернету чи GitHub недоступний: тиша, жодних помилок для користувача.
//
// Модуль не залежить від Electron. Мережа й запуск інсталятора передаються
// ззовні (transport, spawnInstaller, onQuit, onReveal), тому його можна
// перевіряти звичайним Node.js.

const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');

const ASSET_INSTALLER = 'EduRing-Installer.exe';
const ASSET_PORTABLE = 'EduRing-Portable.exe';
const DAY_MS = 24 * 60 * 60 * 1000;
const RETRY_MS = 30 * 60 * 1000;       // після невдалої спроби: не частіше, ніж раз на 30 хв
const CHECK_NOW_COOLDOWN_MS = 60 * 1000;
const MAX_SIZE = 600 * 1024 * 1024;
const MAX_REDIRECTS = 5;

// ─── Версії ────────────────────────────────────────────────────────────
function parseVersion(v) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)(?:[.-].*)?$/.exec(String(v || '').trim());
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}
function isNewer(candidate, current) {
  const a = parseVersion(candidate), b = parseVersion(current);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i++) { if (a[i] !== b[i]) return a[i] > b[i]; }
  return false;
}
function cleanVersion(v) {
  const p = parseVersion(v);
  return p ? p.join('.') : null;
}

// ─── Дозволені адреси: тільки https та сервери GitHub ──────────────────
function isAllowedUrl(u) {
  try {
    const x = new URL(u);
    if (x.protocol !== 'https:') return false;
    const h = x.hostname.toLowerCase();
    return h === 'api.github.com' || h === 'github.com' || h.endsWith('.githubusercontent.com');
  } catch { return false; }
}

// ─── Мережа на звичайному Node.js (для перевірок). У програмі замість неї
// використовується Electron net (server/transport-electron.js): він бере
// системні налаштування проксі школи. ───────────────────────────────────
function nodeRequest(url, headers, onResponse, onError, redirects = 0) {
  if (!isAllowedUrl(url)) return onError(new Error('Адресу не дозволено'));
  const req = https.get(url, { headers }, (res) => {
    if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
      res.resume();
      if (redirects >= MAX_REDIRECTS) return onError(new Error('Забагато перенаправлень'));
      const next = new URL(res.headers.location, url).toString();
      return nodeRequest(next, headers, onResponse, onError, redirects + 1);
    }
    onResponse(res);
  });
  req.setTimeout(60000, () => req.destroy(new Error('Час очікування вичерпано')));
  req.on('error', onError);
}

const nodeTransport = {
  getJson(url, headers) {
    return new Promise((resolve, reject) => {
      nodeRequest(url, headers, (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try { json = JSON.parse(text); } catch {}
          resolve({ status: res.statusCode, json });
        });
        res.on('error', reject);
      }, reject);
    });
  },
  download(url, dest, headers, onProgress) {
    return new Promise((resolve, reject) => {
      nodeRequest(url, headers, (res) => {
        if (res.statusCode !== 200) { res.resume(); return reject(new Error(`HTTP ${res.statusCode}`)); }
        const total = Number(res.headers['content-length']) || 0;
        let got = 0;
        const out = fs.createWriteStream(dest);
        res.on('data', (c) => { got += c.length; if (onProgress) onProgress(got, total); });
        res.on('error', (e) => { out.destroy(); reject(e); });
        out.on('error', reject);
        out.on('finish', () => resolve({ bytes: got }));
        res.pipe(out);
      }, reject);
    });
  },
};

function sha256File(file) {
  return new Promise((resolve, reject) => {
    const h = crypto.createHash('sha256');
    const s = fs.createReadStream(file);
    s.on('data', (c) => h.update(c));
    s.on('error', reject);
    s.on('end', () => resolve(h.digest('hex')));
  });
}

function readConfig(configPath) {
  try {
    const c = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    const ok = (s) => typeof s === 'string' && /^[A-Za-z0-9._-]{1,100}$/.test(s);
    if (ok(c.owner) && ok(c.repo)) return { owner: c.owner, repo: c.repo };
  } catch {}
  return null;
}

// ─── Основний об'єкт ───────────────────────────────────────────────────
function createUpdater(opts) {
  const {
    state,                 // dbHandle.state (беремо state.settings)
    save,                  // dbHandle.save
    currentVersion,
    updatesDir,
    downloadsDir,          // куди класти файл портативної версії
    configPath,
    config,                // або готовий { owner, repo } (для тестів)
    transport = nodeTransport,
    portable = false,
    spawnInstaller,        // (file) => void ; кидає помилку, якщо не вдалося
    onQuit = () => {},
    onReveal = () => {},
    now = () => Date.now(),
  } = opts;

  const settings = state.settings;
  const cfg = config || (configPath ? readConfig(configPath) : null);
  const kind = portable ? 'portable' : 'installer';
  const assetName = portable ? ASSET_PORTABLE : ASSET_INSTALLER;

  let phase = 'idle';          // idle | checking | downloading | ready
  let progress = 0;
  let lastError = null;
  let lastAttempt = 0;
  let busy = null;             // проміс поточної перевірки
  let installing = false;

  function ensureDir() { try { fs.mkdirSync(updatesDir, { recursive: true }); } catch {} }

  function getReady() {
    try {
      const r = JSON.parse(settings.update_ready || 'null');
      if (r && r.version && r.file && fs.existsSync(r.file) && isNewer(r.version, currentVersion)) return r;
    } catch {}
    return null;
  }
  function setReady(r) {
    if (r) settings.update_ready = JSON.stringify(r); else delete settings.update_ready;
    save();
  }

  // Прибрати все зайве: старі файли, що вже не потрібні
  function cleanup(keepFile) {
    try {
      if (!fs.existsSync(updatesDir)) return;
      for (const f of fs.readdirSync(updatesDir)) {
        const full = path.join(updatesDir, f);
        if (keepFile && path.resolve(full) === path.resolve(keepFile)) continue;
        try { fs.unlinkSync(full); } catch {}
      }
    } catch {}
  }

  // При запуску: якщо ми вже оновились, або готовий файл зник, прибираємо слід
  function init() {
    const r = getReady();
    if (r) { phase = 'ready'; cleanup(r.file); }
    else {
      if (settings.update_ready) setReady(null);
      cleanup(null);
    }
  }

  const enabled = () => settings.update_enabled !== '0';
  const configured = () => !!cfg;

  function getStatus() {
    const ready = getReady();
    const skipped = settings.update_skipped || '';
    const postponedUntil = Number(settings.update_postponed_until) || 0;
    const visible = !!ready && enabled() && skipped !== ready.version && now() >= postponedUntil;
    return {
      configured: configured(),
      enabled: enabled(),
      current: currentVersion,
      portable,
      phase,
      progress,
      failed: !!lastError,
      lastCheck: Number(settings.update_last_check) || 0,
      ready: ready ? { version: ready.version, notes: ready.notes || '', size: ready.size || 0 } : null,
      visible,
      postponedUntil,
      skipped,
    };
  }

  async function doCheck() {
    const headers = { 'Accept': 'application/vnd.github+json', 'User-Agent': `EduRing/${currentVersion}` };
    phase = 'checking';
    lastError = null;
    try {
      const api = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/releases/latest`;
      const { status, json } = await transport.getJson(api, headers);
      if (status === 404) {
        // реліз ще не створено: це не помилка
        settings.update_last_check = String(now()); save();
        return;
      }
      if (status !== 200 || !json) throw new Error(`HTTP ${status}`);
      if (json.draft || json.prerelease) { settings.update_last_check = String(now()); save(); return; }

      const version = cleanVersion(json.tag_name);
      settings.update_last_check = String(now());
      if (!version || !isNewer(version, currentVersion)) {
        if (getReady() === null && settings.update_ready) setReady(null);
        save();
        return;
      }
      if ((settings.update_skipped || '') === version) { save(); return; }

      const have = getReady();
      if (have && have.version === version) { phase = 'ready'; save(); return; }

      const asset = (json.assets || []).find((a) => a && a.name === assetName);
      if (!asset) throw new Error('У релізі немає потрібного файлу');
      const size = Number(asset.size);
      if (!size || size > MAX_SIZE) throw new Error('Невірний розмір файлу');
      const url = asset.browser_download_url;
      const prefix = `https://github.com/${cfg.owner}/${cfg.repo}/releases/download/`;
      if (typeof url !== 'string' || !url.startsWith(prefix)) throw new Error('Невірна адреса файлу');

      ensureDir();
      const part = path.join(updatesDir, `EduRing-${version}-${kind}.exe.part`);
      const final = path.join(updatesDir, `EduRing-${version}-${kind}.exe`);
      try { fs.unlinkSync(part); } catch {}

      phase = 'downloading'; progress = 0;
      await transport.download(url, part, { 'User-Agent': headers['User-Agent'] }, (got, total) => {
        progress = (total || size) ? Math.min(1, got / (total || size)) : 0;
      });

      const real = fs.statSync(part).size;
      if (real !== size) { try { fs.unlinkSync(part); } catch {} throw new Error('Розмір завантаженого файлу не збігається'); }
      if (typeof asset.digest === 'string' && asset.digest.startsWith('sha256:')) {
        const want = asset.digest.slice(7).toLowerCase();
        const got = await sha256File(part);
        if (got !== want) { try { fs.unlinkSync(part); } catch {} throw new Error('Контрольна сума не збігається'); }
      }
      cleanup(part); // прибираємо старі файли, але не щойно завантажений
      fs.renameSync(part, final);
      const notes = String(json.body || '').replace(/\r/g, '').trim().slice(0, 700);
      delete settings.update_postponed_until; // нова версія: стара відкладка не діє
      setReady({ version, file: final, size, notes, kind });
      phase = 'ready'; progress = 1;
    } catch (e) {
      lastError = e && e.message ? e.message : String(e);
      phase = getReady() ? 'ready' : 'idle';
    } finally {
      if (phase === 'checking' || phase === 'downloading') phase = getReady() ? 'ready' : 'idle';
    }
  }

  // Перевірка. Без force поважає добову паузу й паузу після помилки.
  async function check({ force = false } = {}) {
    if (!cfg || !enabled()) return getStatus();
    if (busy) { await busy; return getStatus(); }
    const t = now();
    if (force) {
      if (lastAttempt && t - lastAttempt < CHECK_NOW_COOLDOWN_MS) return getStatus();
    } else {
      const last = Number(settings.update_last_check) || 0;
      if (last && t - last < DAY_MS) return getStatus();
      if (lastAttempt && t - lastAttempt < RETRY_MS) return getStatus();
    }
    lastAttempt = t;
    busy = doCheck().finally(() => { busy = null; });
    await busy;
    return getStatus();
  }

  // Викликається з головного процесу раз на кілька хвилин
  function tick() { return check({ force: false }).catch(() => {}); }

  function postpone() {
    settings.update_postponed_until = String(now() + DAY_MS);
    save();
    return getStatus();
  }
  function skip() {
    const r = getReady();
    if (r) { settings.update_skipped = r.version; save(); }
    return getStatus();
  }
  function setEnabled(v) {
    settings.update_enabled = v ? '1' : '0';
    save();
    return getStatus();
  }

  // «Оновити»: інсталятор запускається і програма закривається;
  // портативну версію зберігаємо в «Завантаження» і показуємо папку.
  function install() {
    const r = getReady();
    if (!r) throw new Error('Оновлення ще не завантажено');
    if (installing) return { mode: 'busy' };
    const inside = path.resolve(r.file).startsWith(path.resolve(updatesDir) + path.sep);
    if (!inside || !fs.existsSync(r.file)) throw new Error('Файл оновлення не знайдено');

    if (portable) {
      const dir = downloadsDir || updatesDir;
      try { fs.mkdirSync(dir, { recursive: true }); } catch {}
      const dest = path.join(dir, `EduRing-Portable-${r.version}.exe`);
      fs.copyFileSync(r.file, dest);
      settings.update_skipped = r.version; // більше не нагадуємо про цю версію
      save();
      try { onReveal(dest); } catch {}
      return { mode: 'portable', path: dest, version: r.version };
    }

    if (typeof spawnInstaller !== 'function') throw new Error('Встановлення недоступне в цьому режимі');
    installing = true;
    try {
      spawnInstaller(r.file);
    } catch (e) {
      installing = false;
      throw e;
    }
    setTimeout(() => { try { onQuit(); } catch {} }, 700);
    return { mode: 'installer', version: r.version };
  }

  init();

  return { check, tick, postpone, skip, setEnabled, install, getStatus, _lastError: () => lastError };
}

module.exports = { createUpdater, parseVersion, isNewer, cleanVersion, isAllowedUrl, nodeTransport, readConfig, ASSET_INSTALLER, ASSET_PORTABLE };
