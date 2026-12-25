import React from 'react';
import { Lock } from 'lucide-react';
import { authStore, cancelUnlock, unlock } from '../auth';
import { fieldStyle, buttonStyle } from './ui.jsx';

// Вікно запиту пароля: з'являється, коли змінюють дані, а пароль ще не введено
export function UnlockDialog() {
  const auth = React.useSyncExternalStore(authStore.subscribe, authStore.getSnapshot);
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const inputRef = React.useRef(null);

  React.useEffect(() => {
    if (auth.requesting) {
      setPassword("");
      setError("");
      setTimeout(() => inputRef.current && inputRef.current.focus(), 30);
    }
  }, [auth.requesting]);

  if (!auth.requesting) return null;

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await unlock(password);
    } catch (err) {
      setError(err.message);
      setPassword("");
      if (inputRef.current) inputRef.current.focus();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 2000, background: "var(--overlay)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center" }}
      onClick={cancelUnlock}
    >
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "30px", width: "min(380px, 90%)", display: "flex", flexDirection: "column", alignItems: "center", gap: "14px", boxShadow: "var(--shadow)" }}
      >
        <span style={{ width: 56, height: 56, borderRadius: 18, background: "var(--blue-soft)", color: "var(--blue)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Lock size={26} />
        </span>
        <div style={{ fontFamily: "var(--font-display)", fontSize: "1.15rem", fontWeight: 700, textAlign: "center" }}>Введіть пароль</div>
        <div style={{ fontSize: "0.84rem", color: "var(--text2)", textAlign: "center", lineHeight: 1.5 }}>Щоб вносити правки, потрібен пароль. Після введення зміни доступні 10 хвилин.</div>
        <input ref={inputRef} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Пароль" autoComplete="off" style={fieldStyle} />
        {error && <div style={{ fontSize: "0.82rem", color: "var(--red)", textAlign: "center" }}>{error}</div>}
        <div style={{ display: "flex", gap: "10px", width: "100%", marginTop: 4 }}>
          <button type="button" onClick={cancelUnlock} style={{ ...buttonStyle(), flex: 1 }}>Скасувати</button>
          <button type="submit" disabled={!password || busy} style={{ ...buttonStyle("primary"), flex: 1, opacity: !password || busy ? 0.55 : 1 }}>Розблокувати</button>
        </div>
      </form>
    </div>
  );
}
