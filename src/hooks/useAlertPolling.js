import React from 'react';
import { api } from '../api';
import { playWithPriority } from '../utils/audioBus';

const ALERT_POLL_MS = 6e3;

function playUrl(e, t) {
  playWithPriority(e, 3, t);
}

export function useAlertPolling(e, t) {
  const [n, r] = React.useState(null),
    [l, i] = React.useState(null),
    [o, u] = React.useState(!1),
    [s, c] = React.useState(null),
    h = React.useRef(null),
    m = React.useRef(null),
    y = !!(e != null && e.enabled),
    g = e == null ? void 0 : e.soundId,
    v = e == null ? void 0 : e.endSoundId,
    S = async () => {
      u(!0), c(null);
      try {
        const P = await api.getAlertStatus();
        if (!P.configured) {
          r(null);
          return;
        }
        if (P.error) {
          c(P.error), r("unknown");
          return;
        }
        const p = P.active ? "active" : "inactive";
        if (r(p), i(new Date()), p === "active" && h.current !== "active") {
          const d = t.find(f => f.id === g);
          d && playUrl(d.url, "звук тривоги");
        }
        if (p === "inactive" && h.current === "active") {
          const d = t.find(f => f.id === v);
          d && playUrl(d.url, "звук відбою");
        }
        h.current = p;
      } catch (P) {
        c(P.message), r("unknown");
      } finally {
        u(!1);
      }
    };
  return React.useEffect(() => (y && (S(), m.current = setInterval(S, ALERT_POLL_MS)), () => clearInterval(m.current)), [y]), {
    status: n,
    lastCheck: l,
    loading: o,
    error: s,
    checkNow: S
  };
}

