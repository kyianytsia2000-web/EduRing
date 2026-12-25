// Пароль на правки: стан розблокування на стороні вікна.
// Сам пароль і перевірка живуть на локальному сервері (server/routes.js).
const BASE = "/api/eduring";

let token = null;
let hasPassword = false;
let unlockedUntil = 0;
let ttlMs = 10 * 60 * 1000;
let pending = null; // { promise, resolve, reject }
let snapshot = makeSnapshot();
const listeners = new Set();

function isUnlocked() {
  return !hasPassword || (!!token && Date.now() < unlockedUntil);
}
function makeSnapshot() {
  return { hasPassword, unlocked: isUnlocked(), requesting: !!pending, unlockedUntil };
}
function emit() {
  snapshot = makeSnapshot();
  listeners.forEach((fn) => fn());
}

export const authStore = {
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  getSnapshot() { return snapshot; },
};

export function getToken() { return token; }

export function touchSession() {
  if (token) unlockedUntil = Date.now() + ttlMs;
}

export function markLocked() {
  token = null;
  hasPassword = true;
  emit();
}

async function readJson(res) {
  try { return await res.json(); } catch { return {}; }
}

export async function refreshAuthStatus() {
  const res = await fetch(BASE + "/auth/status", { headers: token ? { "X-Eduring-Token": token } : {} });
  const json = await readJson(res);
  hasPassword = !!json.hasPassword;
  if (json.ttlMs) ttlMs = json.ttlMs;
  if (hasPassword && !json.unlocked) token = null;
  if (!hasPassword) token = null;
  emit();
  return json;
}

// Повертає проміс, який виконується, коли можна вносити зміни.
export function ensureUnlocked() {
  if (isUnlocked()) return Promise.resolve();
  if (pending) return pending.promise;
  let resolve, reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  pending = { promise, resolve, reject };
  emit();
  return promise;
}

export async function unlock(password) {
  const res = await fetch(BASE + "/auth/unlock", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  const json = await readJson(res);
  if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
  token = json.token;
  if (json.ttlMs) ttlMs = json.ttlMs;
  unlockedUntil = Date.now() + ttlMs;
  if (pending) { pending.resolve(); pending = null; }
  emit();
}

export function cancelUnlock() {
  if (pending) {
    const err = new Error("Скасовано");
    err.silent = true;
    pending.reject(err);
    pending = null;
    emit();
  }
}

export async function lockNow() {
  const t = token;
  token = null;
  emit();
  if (t) {
    try { await fetch(BASE + "/auth/lock", { method: "POST", headers: { "X-Eduring-Token": t } }); } catch {}
  }
}

// Встановити, змінити або прибрати пароль (порожній рядок прибирає).
export async function changePassword(newPassword) {
  await ensureUnlocked();
  const res = await fetch(BASE + "/auth/password", {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...(token ? { "X-Eduring-Token": token } : {}) },
    body: JSON.stringify({ newPassword }),
  });
  const json = await readJson(res);
  if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
  hasPassword = !!json.hasPassword;
  token = json.token || null;
  if (json.ttlMs) ttlMs = json.ttlMs;
  unlockedUntil = token ? Date.now() + ttlMs : 0;
  emit();
}
