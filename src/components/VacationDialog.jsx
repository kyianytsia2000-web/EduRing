import React from 'react';
import { Sun, X } from 'lucide-react';
import { buttonStyle, fieldStyle } from './ui.jsx';
import { fmtDate, vacationStatus } from '../utils/vacation';

export function Switch({ on, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      style={{ width: 46, height: 26, borderRadius: 20, border: "none", padding: 3, cursor: "pointer", flexShrink: 0,
        background: on ? "var(--blue)" : "var(--surface2)", boxShadow: "inset 0 0 0 1px var(--border)", display: "flex", justifyContent: on ? "flex-end" : "flex-start", transition: "background 0.2s" }}>
      <span style={{ width: 20, height: 20, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,0.35)" }} />
    </button>
  );
}

// Вікно "Канікули": вмикач і необов'язкові дати "з" та "по".
export function VacationDialog({ vacation, onSave, onClose }) {
  const v = vacation || { enabled: false, from: null, to: null };
  const [enabled, setEnabled] = React.useState(!!v.enabled);
  const [from, setFrom] = React.useState(v.from || "");
  const [to, setTo] = React.useState(v.to || "");
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState("");

  const status = vacationStatus(v, new Date());

  async function save() {
    setErr("");
    if (from && to && to < from) { setErr("Дата «по» раніше за дату «з»"); return; }
    setBusy(true);
    try {
      await onSave({ enabled, from: enabled ? from || null : null, to: enabled ? to || null : null });
      onClose();
    } catch (e) {
      if (!e.silent) setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  const statusText =
    status === "active" ? (v.to ? `Зараз канікули. Дзвінки повернуться після ${fmtDate(v.to)}.` : "Зараз канікули. Дзвінки вимкнені, доки ви не вимкнете режим.")
    : status === "scheduled" ? `Канікули почнуться ${fmtDate(v.from)}. До цього дня дзвінки лунають як зазвичай.`
    : "Канікули вимкнені. Дзвінки лунають за розкладом.";

  const label = { fontSize: "0.82rem", color: "var(--text3)", fontWeight: 600 };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "var(--overlay)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center" }} onClick={onClose}>
      <div role="dialog" aria-label="Канікули" onClick={(ev) => ev.stopPropagation()}
        style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "26px 28px", width: "min(500px, 92%)", display: "flex", flexDirection: "column", gap: 16, boxShadow: "var(--shadow)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ width: 42, height: 42, borderRadius: "var(--radius-xs)", background: "rgba(245,158,11,0.16)", color: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Sun size={22} /></span>
          <div style={{ flex: 1, fontFamily: "var(--font-display)", fontSize: "1.3rem", fontWeight: 800 }}>Канікули</div>
          <button onClick={onClose} aria-label="Закрити" style={{ ...buttonStyle(), padding: 8 }}><X size={16} /></button>
        </div>

        <div style={{ fontSize: "0.88rem", color: "var(--text2)", lineHeight: 1.55 }}>
          Під час канікул дзвінки за розкладом не лунають. Хвилина мовчання, повітряні тривоги та спец. сповіщення працюють як зазвичай.
        </div>

        <div style={{ fontSize: "0.85rem", fontWeight: 600, padding: "10px 14px", borderRadius: "var(--radius-xs)", background: status === "active" ? "rgba(245,158,11,0.14)" : "var(--surface2)", color: status === "active" ? "var(--accent)" : "var(--text2)" }}>{statusText}</div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, justifyContent: "space-between", padding: "4px 2px" }}>
          <span style={{ fontWeight: 600, fontSize: "1rem" }}>Увімкнути канікули</span>
          <Switch on={enabled} onChange={setEnabled} label="Увімкнути канікули" />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, opacity: enabled ? 1 : 0.5 }}>
          <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={label}>З (необов'язково)</span>
            <input type="date" value={from} disabled={!enabled} onChange={(e) => setFrom(e.target.value)} style={fieldStyle} />
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={label}>По (необов'язково)</span>
            <input type="date" value={to} disabled={!enabled} onChange={(e) => setTo(e.target.value)} style={fieldStyle} />
          </label>
        </div>
        <div style={{ fontSize: "0.8rem", color: "var(--text3)", lineHeight: 1.5, marginTop: -6 }}>
          Без дат канікули тривають, доки ви їх не вимкнете. Якщо вказати «З», дзвінки замовкнуть у цей день самі. Дата «По» - останній день канікул: наступного дня дзвінки ввімкнуться самі.
        </div>

        {err && <div style={{ fontSize: "0.85rem", color: "var(--red)" }}>{err}</div>}

        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={save} disabled={busy} style={{ ...buttonStyle("primary"), flex: 1 }}>Зберегти</button>
          <button onClick={onClose} style={{ ...buttonStyle(), flex: 1 }}>Скасувати</button>
        </div>
      </div>
    </div>
  );
}
