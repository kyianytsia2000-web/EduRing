import React from 'react';
import { Download, X } from 'lucide-react';
import { buttonStyle } from './ui.jsx';

// Смужка «Доступна нова версія». Нічого не робить сама: користувач обирає,
// що з цим робити. Усі три кнопки стоять в один ряд. Програма й дзвінки
// працюють як зазвичай, навіть якщо смужку не читають тижнями.
export function UpdateBanner({ update, onPostpone, onSkip, onInstall }) {
  const [confirm, setConfirm] = React.useState(false);
  const [notes, setNotes] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState("");
  const [done, setDone] = React.useState(null); // { mode, path } після «Оновити»

  async function run(fn) {
    setErr("");
    try { await fn(); } catch (e) { if (!e.silent) setErr(e.message || "Не вдалося"); }
  }

  async function doInstall() {
    setBusy(true);
    setErr("");
    try {
      const r = await onInstall();
      setConfirm(false);
      setDone(r);
    } catch (e) {
      setConfirm(false);
      if (!e.silent) setErr(e.message || "Не вдалося оновити");
    } finally {
      setBusy(false);
    }
  }

  if (done && done.mode === "installer") {
    return <div className="upd-banner"><Download size={22} /><div className="upd-text"><b>Починається встановлення</b><span>Програма зараз закриється й запуститься вже оновленою.</span></div></div>;
  }
  if (done && done.mode === "portable") {
    return (
      <div className="upd-banner">
        <Download size={22} />
        <div className="upd-text">
          <b>Нову версію збережено в папці «Завантаження»</b>
          <span>Закрийте EduRing (значок біля годинника Windows, «Вийти») і запустіть новий файл EduRing-Portable-{done.version}.exe.</span>
        </div>
        <div className="upd-btns"><button style={buttonStyle()} onClick={() => setDone(null)}>Зрозуміло</button></div>
      </div>
    );
  }
  if (!update.visible || !update.ready) return null;

  const v = update.ready.version;
  const text = update.portable
    ? "Нову версію завантажено. Кнопка «Оновити» збереже файл у папці «Завантаження»."
    : "Нову версію завантажено. Встановіть її, коли вам зручно: програма й дзвінки працюють як зазвичай.";

  return (
    <>
      <div className="upd-banner" role="status">
        <Download size={22} style={{ flexShrink: 0 }} />
        <div className="upd-text">
          <b>Доступна нова версія {v}</b>
          <span>{text}</span>
          {update.ready.notes && (
            <>
              <button className="upd-link" onClick={() => setNotes((n) => !n)}>{notes ? "Сховати, що нового" : "Що нового"}</button>
              {notes && <div className="upd-notes">{update.ready.notes}</div>}
            </>
          )}
          {err && <span style={{ color: "var(--red)" }}>{err}</span>}
        </div>
        <div className="upd-btns">
          <button style={buttonStyle()} onClick={() => run(onSkip)}>Пропустити оновлення</button>
          <button style={buttonStyle()} onClick={() => run(onPostpone)}>Відкласти оновлення</button>
          <button style={buttonStyle("primary")} onClick={() => setConfirm(true)}>Оновити</button>
        </div>
      </div>

      {confirm && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "var(--overlay)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => !busy && setConfirm(false)}>
          <div role="dialog" aria-label="Оновити" onClick={(ev) => ev.stopPropagation()}
            style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "26px 28px", width: "min(460px, 92%)", display: "flex", flexDirection: "column", gap: 14, boxShadow: "var(--shadow)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ flex: 1, fontFamily: "var(--font-display)", fontSize: "1.25rem", fontWeight: 800 }}>Оновити до версії {v}?</div>
              <button onClick={() => setConfirm(false)} aria-label="Закрити" style={{ ...buttonStyle(), padding: 8 }} disabled={busy}><X size={16} /></button>
            </div>
            <div style={{ fontSize: "0.9rem", color: "var(--text2)", lineHeight: 1.6 }}>
              {update.portable
                ? "Файл нової версії буде збережено в папці «Завантаження». Потім закрийте EduRing (значок біля годинника Windows, «Вийти») і запустіть новий файл. Налаштування й розклад збережуться."
                : "Програму буде закрито, відкриється встановлення, а нова версія запуститься сама. На цей час дзвінки не лунатимуть. Налаштування й розклад збережуться."}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button style={{ ...buttonStyle("primary"), flex: 1 }} onClick={doInstall} disabled={busy}>Оновити</button>
              <button style={{ ...buttonStyle(), flex: 1 }} onClick={() => setConfirm(false)} disabled={busy}>Скасувати</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
