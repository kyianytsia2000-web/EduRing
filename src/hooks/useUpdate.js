import React from 'react';
import { api } from '../api';

const EMPTY = { configured: false, enabled: false, current: "", portable: false, phase: "idle", progress: 0, lastCheck: 0, ready: null, visible: false, postponedUntil: 0, skipped: "" };

// Стан оновлення програми. Опитуємо локальний сервер раз на кілька хвилин:
// це дешево, а саму перевірку GitHub робить головний процес (раз на добу).
export function useUpdate() {
  const [status, setStatus] = React.useState(EMPTY);
  const refresh = React.useCallback(async () => {
    try { setStatus(await api.getUpdate()); } catch { /* нічого: смужки просто не буде */ }
  }, []);
  React.useEffect(() => {
    refresh();
    const id = setInterval(refresh, 3 * 60 * 1000);
    return () => clearInterval(id);
  }, [refresh]);

  const wrap = (fn) => async (...a) => { try { const r = await fn(...a); await refresh(); return r; } catch (e) { await refresh(); throw e; } };
  return {
    update: status,
    refresh,
    check: wrap(api.checkUpdate),
    postpone: wrap(api.postponeUpdate),
    skip: wrap(api.skipUpdate),
    install: wrap(api.installUpdate),
    setEnabled: wrap(api.setUpdateEnabled)
  };
}
