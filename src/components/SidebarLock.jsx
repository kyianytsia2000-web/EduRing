import React from 'react';
import { Lock, LockOpen } from 'lucide-react';
import { authStore, lockNow, unlock, ensureUnlocked } from '../auth';
import { fieldStyle, buttonStyle } from './ui.jsx';

// Блок пароля внизу меню: поле, "Розблокувати" і "Заблокувати"
export function SidebarLock({ focusSignal }) {
  const auth = React.useSyncExternalStore(authStore.subscribe, authStore.getSnapshot);
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [flash, setFlash] = React.useState(false);
  const inputRef = React.useRef(null);

  React.useEffect(() => {
    if (!focusSignal) return;
    if (inputRef.current) inputRef.current.focus();
    setFlash(true);
    const id = setTimeout(() => setFlash(false), 1200);
    return () => clearTimeout(id);
  }, [focusSignal]);

  async function submit(e) {
    e.preventDefault();
    if (busy || !password) return;
    setBusy(true);
    setError("");
    try {
      await unlock(password);
      setPassword("");
    } catch (err) {
      setError(err.message);
      setPassword("");
    } finally {
      setBusy(false);
    }
  }

  if (!auth.hasPassword) {
    return (
      <div className="side-hide" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.8rem", color: "var(--text3)", justifyContent: "center", padding: "4px 0" }}>
        <LockOpen size={15} /> Пароль не задано
      </div>
    );
  }

  return (
    <>
      <div className="side-hide" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {auth.unlocked ? (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.84rem", fontWeight: 600, color: "var(--green)", padding: "2px 4px" }}>
              <LockOpen size={16} /> Правки розблоковано
            </div>
            <button onClick={() => lockNow()} style={{ ...buttonStyle(), width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Lock size={15} /> Заблокувати
            </button>
          </>
        ) : (
          <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.84rem", fontWeight: 600, color: "var(--text2)", padding: "2px 4px" }}>
              <Lock size={16} /> Правки заблоковано
            </div>
            <input
              ref={inputRef} type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="Пароль" autoComplete="off"
              style={{ ...fieldStyle, padding: "10px 12px", fontSize: "0.88rem", borderColor: flash ? "var(--blue)" : error ? "var(--red)" : undefined, boxShadow: flash ? "0 0 0 3px var(--blue-soft)" : "none" }}
            />
            {error && <div style={{ fontSize: "0.78rem", color: "var(--red)" }}>{error}</div>}
            <button type="submit" disabled={!password || busy} style={{ ...buttonStyle("primary"), width: "100%", opacity: !password || busy ? 0.55 : 1 }}>Розблокувати</button>
          </form>
        )}
      </div>
      <button
        className="side-only"
        title={auth.unlocked ? "Заблокувати правки" : "Розблокувати правки"}
        onClick={async () => { if (auth.unlocked) { await lockNow(); return; } try { await ensureUnlocked(); } catch {} }}
        style={{ display: "none", alignItems: "center", justifyContent: "center", width: 44, height: 44, borderRadius: "var(--radius-xs)", border: "1px solid var(--border)", background: "var(--surface)", color: auth.unlocked ? "var(--green)" : "var(--text2)", cursor: "pointer" }}
      >
        {auth.unlocked ? <LockOpen size={18} /> : <Lock size={18} />}
      </button>
    </>
  );
}
