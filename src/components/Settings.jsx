import React from 'react';
import { BookOpen, Check, Info, KeyRound, Lock, LockOpen, Music, Palette } from 'lucide-react';
import { authStore, changePassword, ensureUnlocked, lockNow } from '../auth';
import { THEMES, getAnimation, getTheme, setAnimation, setTheme } from '../theme';
import { SoundManager } from './SoundManager.jsx';
import { Guide } from './Guide.jsx';
import { Switch } from './VacationDialog.jsx';
import { Panel, buttonStyle, fieldStyle } from './ui.jsx';
import { version } from '../../package.json';

function ThemePreview({ id }) {
  const dark = { bg: "#0a1224", card: "#1a2850", line: "#4c8dff" };
  const light = { bg: "#eef3fb", card: "#ffffff", line: "#2563eb" };
  const box = (c, extra) => (
    <div style={{ background: c.bg, flex: 1, padding: 8, display: "flex", flexDirection: "column", gap: 5, ...extra }}>
      <div style={{ height: 7, width: "55%", borderRadius: 4, background: c.line }} />
      <div style={{ height: 16, borderRadius: 6, background: c.card }} />
      <div style={{ height: 16, borderRadius: 6, background: c.card }} />
    </div>
  );
  return (
    <div style={{ display: "flex", flex: 1, minHeight: 84, borderRadius: 12, overflow: "hidden", border: "1px solid var(--border)" }}>
      {id === "dark" && box(dark)}
      {id === "light" && box(light)}
      {id === "system" && <>{box(light)}{box(dark)}</>}
    </div>
  );
}

function ThemePanel() {
  const [theme, setThemeState] = React.useState(getTheme());
  const [anim, setAnimState] = React.useState(getAnimation() === "on");
  function choose(id) { setTheme(id); setThemeState(id); }
  function toggleAnim(on) { setAnimation(on ? "on" : "off"); setAnimState(on); }
  return (
    <Panel icon={Palette} title="Тема оформлення" hint="Зберігається на цьому комп'ютері. Варіант «Як у Windows» перемикається сам разом із системою.">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12, flex: 1 }}>
        {THEMES.map((t) => {
          const active = theme === t.id;
          return (
            <button key={t.id} onClick={() => choose(t.id)} aria-pressed={active}
              style={{ display: "flex", flexDirection: "column", gap: 10, padding: 10, borderRadius: "var(--radius-sm)", cursor: "pointer", textAlign: "left",
                background: active ? "var(--blue-soft)" : "var(--surface2)", border: `2px solid ${active ? "var(--blue)" : "transparent"}`, color: "var(--text)" }}>
              <ThemePreview id={t.id} />
              <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.9rem", fontWeight: 600 }}>
                {t.label}
                {active && <Check size={16} color="var(--blue)" />}
              </span>
            </button>
          );
        })}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, padding: "12px 14px", borderRadius: "var(--radius-xs)", background: "var(--surface2)" }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: "0.92rem", fontWeight: 600 }}>Анімація фону</div>
          <div style={{ fontSize: "0.8rem", color: "var(--text3)", marginTop: 2, lineHeight: 1.45 }}>Хвилі на фоні повільно рухаються. Вимкніть, якщо комп'ютер слабкий.</div>
        </div>
        <Switch on={anim} onChange={toggleAnim} label="Анімація фону" />
      </div>
    </Panel>
  );
}

function PasswordPanel() {
  const auth = React.useSyncExternalStore(authStore.subscribe, authStore.getSnapshot);
  const [mode, setMode] = React.useState(null); // null | "set" | "remove"
  const [pw1, setPw1] = React.useState("");
  const [pw2, setPw2] = React.useState("");
  const [msg, setMsg] = React.useState(null); // { ok, text }

  function reset() { setMode(null); setPw1(""); setPw2(""); }

  async function save(e) {
    e.preventDefault();
    setMsg(null);
    if (pw1.length < 4) return setMsg({ ok: false, text: "Пароль має містити щонайменше 4 символи" });
    if (pw1 !== pw2) return setMsg({ ok: false, text: "Паролі не збігаються" });
    try {
      await changePassword(pw1);
      setMsg({ ok: true, text: "Пароль збережено" });
      reset();
    } catch (err) {
      if (!err.silent) setMsg({ ok: false, text: err.message });
    }
  }

  async function remove() {
    setMsg(null);
    try {
      await changePassword("");
      setMsg({ ok: true, text: "Пароль прибрано" });
      reset();
    } catch (err) {
      if (!err.silent) setMsg({ ok: false, text: err.message });
    }
  }

  const StatusIcon = auth.hasPassword && !auth.unlocked ? Lock : LockOpen;
  const formVisible = !auth.hasPassword || mode === "set";

  return (
    <Panel icon={KeyRound} title="Пароль на правки" hint="Закриває всі зміни: розклад, звуки, сповіщення, вимкнення системи. Головну сторінку можна переглядати без пароля.">
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderRadius: "var(--radius-xs)", fontSize: "0.9rem", fontWeight: 600,
        background: auth.hasPassword ? (auth.unlocked ? "var(--green-soft)" : "var(--blue-soft)") : "var(--surface2)",
        color: auth.hasPassword ? (auth.unlocked ? "var(--green)" : "var(--blue)") : "var(--text2)" }}>
        <StatusIcon size={18} />
        {auth.hasPassword ? (auth.unlocked ? "Пароль встановлено. Зараз розблоковано" : "Пароль встановлено. Зараз заблоковано") : "Пароль не встановлено: зміни може вносити будь-хто"}
      </div>

      {formVisible && (
        <form onSubmit={save} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input type="password" value={pw1} onChange={(e) => setPw1(e.target.value)} placeholder="Новий пароль" autoComplete="off" style={fieldStyle} />
          <input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} placeholder="Повторіть пароль" autoComplete="off" style={fieldStyle} />
          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" style={buttonStyle("primary")}>{auth.hasPassword ? "Зберегти новий пароль" : "Встановити пароль"}</button>
            {auth.hasPassword && <button type="button" onClick={reset} style={buttonStyle()}>Скасувати</button>}
          </div>
        </form>
      )}

      {auth.hasPassword && mode === null && (
        <div style={{ display: "flex", gap: 10, flexWrap: "nowrap" }}>
          <button onClick={async () => { try { await ensureUnlocked(); setMode("set"); } catch {} }} style={buttonStyle()}>Змінити пароль</button>
          <button onClick={remove} style={buttonStyle("danger")}>Прибрати пароль</button>
          {auth.unlocked && <button onClick={lockNow} style={buttonStyle()}><Lock size={15} />Заблокувати</button>}
        </div>
      )}

      {msg && <div style={{ fontSize: "0.85rem", color: msg.ok ? "var(--green)" : "var(--red)" }}>{msg.text}</div>}
    </Panel>
  );
}

export function Settings({ sounds, onUploadSound, onDeleteSound }) {
  return (
    <>
      <div style={{ fontFamily: "var(--font-display)", fontSize: "1.7rem", fontWeight: 800 }}>Налаштування</div>
      <div className="settings-grid">
        <ThemePanel />
        <PasswordPanel />
        <Panel className="span-2" icon={Music} title="Звуки">
          <SoundManager sounds={sounds} onUploadSound={onUploadSound} onDeleteSound={onDeleteSound} />
        </Panel>
        <Panel className="span-2" icon={BookOpen} title="Інструкція" hint="Як працювати з програмою: від першого запуску до тривог і канікул.">
          <Guide />
        </Panel>
        <Panel className="span-2" icon={Info} title="Про додаток">
          <div style={{ fontSize: "0.9rem", color: "var(--text2)", lineHeight: 1.6 }}>
            EduRing, версія {version}. Додаток працює без інтернету. Інтернет потрібен для розділу «Повітряні тривоги» та для перевірки нових версій. Автор, ліцензія й оновлення: кнопка «Про додаток» унизу меню.
          </div>
        </Panel>
      </div>
    </>
  );
}
