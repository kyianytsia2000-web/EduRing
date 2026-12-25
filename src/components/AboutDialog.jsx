import React from 'react';
import { ArrowLeft, ExternalLink, X } from 'lucide-react';
import { ABOUT } from '../about';
import { Logo } from './Logo.jsx';
import { Guide } from './Guide.jsx';
import { Switch } from './VacationDialog.jsx';
import { buttonStyle } from './ui.jsx';
import { version } from '../../package.json';

function Row({ label, children }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "130px 1fr", gap: 12, padding: "9px 0", borderBottom: "1px solid var(--border)", fontSize: "0.92rem", alignItems: "baseline" }}>
      <span style={{ color: "var(--text3)", fontWeight: 600 }}>{label}</span>
      <span style={{ color: "var(--text)", wordBreak: "break-word" }}>{children}</span>
    </div>
  );
}

const linkStyle = { color: "var(--blue)", textDecoration: "none", fontWeight: 600 };

function updateText(u, checking) {
  if (checking) return "Перевіряю...";
  if (!u.enabled) return "Перевірку оновлень вимкнено.";
  if (u.phase === "downloading") return `Завантажується нова версія: ${Math.round((u.progress || 0) * 100)}%`;
  if (u.ready) return `Нова версія ${u.ready.version} завантажена.${u.skipped === u.ready.version ? " Ви її пропустили." : u.visible ? " Смужка з кнопкою «Оновити» зверху." : " Нагадаю пізніше."}`;
  if (u.failed) return "Не вдалося зв'язатися з сервером оновлень. Перевірте інтернет.";
  if (u.lastCheck) return `У вас остання версія. Остання перевірка: ${new Date(u.lastCheck).toLocaleString("uk-UA")}.`;
  return "Перевірка раз на добу. Ще не перевіряли.";
}

// Вікно «Про додаток»: автор, версія, ліцензія, оновлення, інструкція, контакти.
export function AboutDialog({ update, onCheck, onSetEnabled, onClose }) {
  const [view, setView] = React.useState("about"); // about | guide
  const [checking, setChecking] = React.useState(false);
  const [err, setErr] = React.useState("");

  async function check() {
    setErr(""); setChecking(true);
    try { await onCheck(); } catch (e) { if (!e.silent) setErr(e.message); } finally { setChecking(false); }
  }
  async function toggle(v) {
    setErr("");
    try { await onSetEnabled(v); } catch (e) { if (!e.silent) setErr(e.message); }
  }

  const wide = view === "guide";
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "var(--overlay)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center" }} onClick={onClose}>
      <div role="dialog" aria-label="Про додаток" onClick={(ev) => ev.stopPropagation()}
        style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "26px 28px", width: wide ? "min(900px, 94%)" : "min(560px, 94%)", maxHeight: "90vh", overflowY: "auto", display: "flex", flexDirection: "column", gap: 16, boxShadow: "var(--shadow)" }}>

        {view === "guide" ? (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button onClick={() => setView("about")} style={buttonStyle()}><ArrowLeft size={16} />Назад</button>
              <div style={{ flex: 1, fontFamily: "var(--font-display)", fontSize: "1.3rem", fontWeight: 800 }}>Інструкція</div>
              <button onClick={onClose} aria-label="Закрити" style={{ ...buttonStyle(), padding: 8 }}><X size={16} /></button>
            </div>
            <Guide />
          </>
        ) : (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <Logo size={64} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "1.7rem", fontWeight: 800, color: "var(--accent)", lineHeight: 1.1 }}>{ABOUT.name}</div>
                <div style={{ fontSize: "0.92rem", color: "var(--text3)", marginTop: 3 }}>{ABOUT.tagline}</div>
              </div>
              <button onClick={onClose} aria-label="Закрити" style={{ ...buttonStyle(), padding: 8, alignSelf: "flex-start" }}><X size={16} /></button>
            </div>

            <div>
              <Row label="Версія">{version}</Row>
              <Row label="Автор">{ABOUT.author}</Row>
              <Row label="Створено">{[ABOUT.place, ABOUT.year].filter(Boolean).join(", ")}</Row>
              {ABOUT.link && <Row label="Посилання"><a href={ABOUT.link} target="_blank" rel="noreferrer" style={linkStyle}>{ABOUT.link}</a></Row>}
              <Row label="Ліцензія"><a href={ABOUT.licenseUrl} target="_blank" rel="noreferrer" style={linkStyle}>{ABOUT.license}</a></Row>
            </div>

            <div style={{ fontSize: "0.84rem", color: "var(--text3)", lineHeight: 1.6 }}>
              Безкоштовно для некомерційного використання, зокрема в школах. Продаж і використання в платних продуктах заборонені. Назва й логотип EduRing належать автору і не передаються для інших продуктів.
              <div style={{ marginTop: 4 }}>Required Notice: Copyright {ABOUT.year} {ABOUT.author}</div>
            </div>

            {update.configured && (
              <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: "14px 16px", display: "flex", flexDirection: "column", gap: 10, background: "var(--surface2)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, justifyContent: "space-between" }}>
                  <span style={{ fontWeight: 700 }}>Перевіряти оновлення</span>
                  <Switch on={update.enabled} onChange={toggle} label="Перевіряти оновлення" />
                </div>
                <div style={{ fontSize: "0.85rem", color: "var(--text2)", lineHeight: 1.55 }}>{updateText(update, checking)}</div>
                <div style={{ fontSize: "0.8rem", color: "var(--text3)", lineHeight: 1.5 }}>
                  Програма раз на добу питає, чи є нова версія, і завантажує її тихо. Нічого не встановлюється саме.
                </div>
                {update.enabled && (
                  <div><button onClick={check} disabled={checking} style={buttonStyle()}>Перевірити зараз</button></div>
                )}
              </div>
            )}

            {err && <div style={{ fontSize: "0.85rem", color: "var(--red)" }}>{err}</div>}

            <div style={{ display: "flex", gap: 10, flexWrap: "nowrap" }}>
              <button onClick={() => setView("guide")} style={{ ...buttonStyle("primary"), flex: 1 }}>Інструкція</button>
              {ABOUT.contactsUrl && (
                <a href={ABOUT.contactsUrl} target="_blank" rel="noreferrer" style={{ ...buttonStyle(), flex: 1, textDecoration: "none" }}>
                  Контакти, зворотній зв'язок<ExternalLink size={15} />
                </a>
              )}
              <button onClick={onClose} style={{ ...buttonStyle(), flex: 1 }}>Закрити</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
