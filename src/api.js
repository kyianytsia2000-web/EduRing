import { ensureUnlocked, getToken, markLocked, touchSession } from './auth';


export const API_BASE = "/api/eduring";

export async function apiFetch(path, options = {}) {
  const { open, ...fetchOptions } = options;
  const method = (fetchOptions.method || "GET").toUpperCase();
  // open: дія, яку може зробити будь-хто без пароля (наприклад, «Відкласти оновлення»)
  const isWrite = method !== "GET" && !open;
  // Якщо встановлено пароль, перед будь-якою зміною просимо розблокувати.
  if (isWrite) await ensureUnlocked();
  const send = () => fetch(API_BASE + path, {
    ...fetchOptions,
    headers: {
      ...(options.body && !(options.body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
      ...(getToken() ? { "X-Eduring-Token": getToken() } : {})
    }
  });
  let res = await send();
  if (res.status === 401) {
    let body = {};
    try { body = await res.clone().json(); } catch {}
    if (body.code === "LOCKED") {
      markLocked();
      await ensureUnlocked();
      res = await send();
    }
  }
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      if (body.error) message = body.error;
    } catch {}
    throw new Error(message);
  }
  if (isWrite) touchSession();
  return res.status === 204 ? null : res.json();
}

export const api = {
  getState: () => apiFetch("/state"),
  addSchedule: (e, t) => apiFetch("/schedules", {
    method: "POST",
    body: JSON.stringify({
      name: e,
      color: t
    })
  }),
  updateSchedule: (e, t) => apiFetch(`/schedules/${e}`, {
    method: "PUT",
    body: JSON.stringify(t)
  }),
  deleteSchedule: e => apiFetch(`/schedules/${e}`, {
    method: "DELETE"
  }),
  addSlot: (e, t) => apiFetch(`/schedules/${e}/slots`, {
    method: "POST",
    body: JSON.stringify(t)
  }),
  updateSlot: (e, t) => apiFetch(`/slots/${e}`, {
    method: "PUT",
    body: JSON.stringify(t)
  }),
  deleteSlot: e => apiFetch(`/slots/${e}`, {
    method: "DELETE"
  }),
  reorderSlots: (e, t) => apiFetch(`/schedules/${e}/reorder`, {
    method: "PUT",
    body: JSON.stringify({
      slotIds: t
    })
  }),
  updateWeekDay: (e, t) => apiFetch(`/week/${e}`, {
    method: "PUT",
    body: JSON.stringify(t)
  }),
  applyWeekSchedule: e => apiFetch("/week/apply-all", {
    method: "POST",
    body: JSON.stringify({
      scheduleId: e
    })
  }),
  addSilenceMoment: e => apiFetch("/silence", {
    method: "POST",
    body: JSON.stringify(e)
  }),
  updateSilenceMoment: (e, t) => apiFetch(`/silence/${e}`, {
    method: "PUT",
    body: JSON.stringify(t)
  }),
  deleteSilenceMoment: e => apiFetch(`/silence/${e}`, {
    method: "DELETE"
  }),
  addSpecialAlert: e => apiFetch("/special", {
    method: "POST",
    body: JSON.stringify(e)
  }),
  updateSpecialAlert: (e, t) => apiFetch(`/special/${e}`, {
    method: "PUT",
    body: JSON.stringify(t)
  }),
  deleteSpecialAlert: e => apiFetch(`/special/${e}`, {
    method: "DELETE"
  }),
  uploadSound: (e, t, n) => {
    const r = new FormData();
    return r.append("file", e), r.append("name", t || e.name.replace(/\.[^.]+$/, "")), r.append("category", n || "bell"), apiFetch("/sounds", {
      method: "POST",
      body: r
    });
  },
  deleteSound: e => apiFetch(`/sounds/${e}`, {
    method: "DELETE"
  }),
  setOnboarding: e => apiFetch("/onboarding", {
    method: "PUT",
    open: true,
    body: JSON.stringify(e)
  }),
  saveSettings: e => apiFetch("/settings", {
    method: "PUT",
    body: JSON.stringify(e)
  }),
  saveVacation: e => apiFetch("/vacation", {
    method: "PUT",
    body: JSON.stringify(e)
  }),
  saveAlertSettings: e => apiFetch("/alert-settings", {
    method: "PUT",
    body: JSON.stringify(e)
  }),
  getAlertStatus: () => apiFetch("/alert-status"),
  getUpdate: () => apiFetch("/update"),
  checkUpdate: () => apiFetch("/update/check", { method: "POST", open: true }),
  postponeUpdate: () => apiFetch("/update/postpone", { method: "POST", open: true }),
  skipUpdate: () => apiFetch("/update/skip", { method: "POST", open: true }),
  installUpdate: () => apiFetch("/update/install", { method: "POST" }),
  setUpdateEnabled: (enabled) => apiFetch("/update/enabled", { method: "PUT", body: JSON.stringify({ enabled }) })
};

