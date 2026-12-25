import React from 'react';

// Спільна картка-панель для розділу "Налаштування"
export function Panel({ icon: Icon, title, hint, children, className }) {
  return (
    <section
      className={className}
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",
        padding: "22px 24px",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        boxShadow: "var(--shadow)"
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        {Icon && (
          <span style={{
            width: 40, height: 40, borderRadius: "var(--radius-xs)", background: "var(--blue-soft)",
            color: "var(--blue)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
          }}>
            <Icon size={20} />
          </span>
        )}
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", fontWeight: 700 }}>{title}</div>
          {hint && <div style={{ fontSize: "0.82rem", color: "var(--text3)", marginTop: 2, lineHeight: 1.45 }}>{hint}</div>}
        </div>
      </div>
      {children}
    </section>
  );
}

export const fieldStyle = {
  background: "var(--bg2)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-xs)",
  padding: "11px 14px",
  color: "var(--text)",
  fontSize: "0.92rem",
  width: "100%"
};

export function buttonStyle(kind = "neutral") {
  const base = {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px",
    padding: "10px 18px", borderRadius: "var(--radius-xs)", fontSize: "0.88rem", fontWeight: 600,
    cursor: "pointer", whiteSpace: "nowrap", border: "1px solid var(--border)",
    background: "var(--surface2)", color: "var(--text)"
  };
  if (kind === "primary") return { ...base, background: "linear-gradient(135deg,#4c8dff,#2f6ee8)", borderColor: "transparent", color: "#fff" };
  if (kind === "danger") return { ...base, background: "var(--red-soft)", borderColor: "rgba(240,96,93,0.35)", color: "var(--red)" };
  return base;
}
