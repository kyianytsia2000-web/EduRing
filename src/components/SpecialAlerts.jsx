import React from 'react';
import { Check, PenLine, Plus, Radio, Trash2, X, Zap } from 'lucide-react';

function SpecialForm({
  draft: e,
  setDraft: t,
  sounds: n,
  onSave: r,
  onCancel: l
}) {
  return <div style={{
    background: "var(--surface)",
    border: "1px solid var(--accent)",
    borderRadius: "var(--radius)",
    padding: "14px",
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  }}><div style={{
      display: "grid",
      gridTemplateColumns: "100px 1fr",
      gap: "8px 12px",
      alignItems: "center"
    }}><label style={{
        fontSize: "0.78rem",
        color: "var(--text2)"
      }}>Назва</label><input style={{
        background: "var(--bg2)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-xs)",
        padding: "6px 10px",
        color: "var(--text)",
        fontSize: "0.85rem",
        width: "100%"
      }} value={e.label || ""} onChange={i => t(o => ({
        ...o,
        label: i.target.value
      }))} /><label style={{
        fontSize: "0.78rem",
        color: "var(--text2)"
      }}>Час</label><input type="time" style={{
        background: "var(--bg2)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-xs)",
        padding: "6px 10px",
        color: "var(--text)",
        fontSize: "0.85rem",
        width: "100%"
      }} value={e.time || "09:00"} onChange={i => t(o => ({
        ...o,
        time: i.target.value
      }))} /><label style={{
        fontSize: "0.78rem",
        color: "var(--text2)"
      }}>Звук</label><select style={{
        background: "var(--bg2)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-xs)",
        padding: "6px 10px",
        color: "var(--text)",
        fontSize: "0.85rem",
        width: "100%"
      }} value={e.soundId || ""} onChange={i => t(o => ({
        ...o,
        soundId: i.target.value ? Number(i.target.value) : null
      }))}><option value="">🔇 Без звуку</option>{n.map(i => <option value={i.id} key={i.id}>{i.name}</option>)}</select></div><div style={{
      display: "flex",
      gap: "8px"
    }}><button style={{
        display: "flex",
        alignItems: "center",
        gap: "6px",
        flex: 1,
        justifyContent: "center",
        background: "var(--green-soft)",
        border: "1px solid rgba(16,185,129,0.3)",
        borderRadius: "var(--radius-xs)",
        padding: "8px",
        color: "var(--green)",
        fontSize: "0.82rem",
        fontFamily: "var(--font-body)",
        cursor: "pointer"
      }} onClick={r}><Check size={13} />Зберегти</button><button style={{
        display: "flex",
        alignItems: "center",
        gap: "6px",
        flex: 1,
        justifyContent: "center",
        background: "var(--surface2)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-xs)",
        padding: "8px",
        color: "var(--text2)",
        fontSize: "0.82rem",
        fontFamily: "var(--font-body)",
        cursor: "pointer"
      }} onClick={l}><X size={13} />Скасувати</button></div></div>;
}

export function SpecialAlerts({
  specialAlerts: e,
  sounds: t,
  onAdd: n,
  onUpdate: r,
  onDelete: l
}) {
  const [i, o] = React.useState(null),
    [u, s] = React.useState({}),
    [c, h] = React.useState(null),
    m = v => {
      h(v.id);
      const S = t.find(P => P.id === v.soundId);
      if (S) try {
        new Audio(S.url).play().catch(P => console.error("[EduRing] Не вдалось відтворити тестовий звук:", P.message));
      } catch (P) {
        console.error("[EduRing] Не вдалось створити звук:", P.message);
      }
      setTimeout(() => h(null), 3e3);
    },
    y = [...(e || [])].sort((v, S) => v.time.localeCompare(S.time)),
    g = () => {
      i === "new" ? n(u) : r(i, u), o(null), s({});
    };
  return <div style={{
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  }}><div style={{
      display: "flex",
      alignItems: "center",
      gap: "9px"
    }}><Zap size={18} color="var(--accent)" /><span style={{
        fontFamily: "var(--font-display)",
        fontSize: "1.05rem",
        fontWeight: "700"
      }}>Спеціальне сповіщення</span></div><p style={{
      fontSize: "0.82rem",
      color: "var(--text2)",
      lineHeight: 1.5
    }}>Разові або регулярні сповіщення (пожежа, евакуація тощо). Признач свій звуковий файл у розділі "Налаштування". Кнопка «Застосувати зараз» запускає його негайно.</p>{y.length === 0 && i !== "new" && <div style={{
      fontSize: "0.82rem",
      color: "var(--text3)",
      textAlign: "center",
      padding: "20px"
    }}>Немає сповіщень. Додайте перше.</div>}<div style={{
      display: "flex",
      flexDirection: "column",
      gap: "6px"
    }}>{y.map(v => {
        var S;
        return i === v.id ? <SpecialForm draft={u} setDraft={s} sounds={t} onSave={g} onCancel={() => {
          o(null), s({});
        }} key={v.id} /> : <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "var(--surface)",
          border: `1px solid ${c === v.id ? "var(--accent)" : "var(--border)"}`,
          borderRadius: "var(--radius-sm)",
          padding: "12px 14px",
          gap: "12px",
          transition: "all 0.2s",
          ...(v.enabled ? {} : {
            opacity: 0.38,
            borderStyle: "dashed"
          })
        }} key={v.id}><div style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            flex: 1
          }}><div style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.2rem",
              fontWeight: "700",
              color: "var(--accent)",
              minWidth: "50px"
            }}>{v.time}</div><div style={{
              display: "flex",
              flexDirection: "column",
              gap: "2px"
            }}><span style={{
                fontSize: "0.9rem",
                fontWeight: "500"
              }}>{v.label}</span><span style={{
                fontSize: "0.72rem",
                color: "var(--text3)"
              }}>{v.soundId ? ((S = t.find(P => P.id === v.soundId)) == null ? void 0 : S.name) || "Звук видалено" : "🔇 Без звуку"}</span></div></div><div style={{
            display: "flex",
            gap: "6px",
            alignItems: "center",
            flexShrink: 0
          }}><button style={{
              display: "flex",
              alignItems: "center",
              gap: "5px",
              background: c === v.id ? "rgba(245,158,11,0.25)" : "rgba(245,158,11,0.12)",
              border: "1px solid rgba(245,158,11,0.4)",
              borderRadius: "var(--radius-xs)",
              padding: "5px 10px",
              color: "var(--accent)",
              fontSize: "0.75rem",
              fontWeight: "600",
              fontFamily: "var(--font-body)",
              cursor: "pointer",
              whiteSpace: "nowrap"
            }} onClick={() => m(v)} disabled={c === v.id}><Radio size={13} />{c === v.id ? "Грає..." : "Застосувати зараз"}</button><button style={{
              fontSize: "0.68rem",
              fontWeight: "600",
              padding: "3px 8px",
              borderRadius: "var(--radius-xs)",
              border: "none",
              cursor: "pointer",
              color: v.enabled ? "var(--green)" : "var(--red)",
              background: v.enabled ? "var(--green-soft)" : "var(--red-soft)"
            }} onClick={() => r(v.id, {
              enabled: !v.enabled
            })}>{v.enabled ? "Увімк" : "Вимк"}</button><button style={{
              background: "var(--surface2)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-xs)",
              padding: "5px 7px",
              color: "var(--text2)",
              display: "flex",
              alignItems: "center",
              cursor: "pointer"
            }} onClick={() => {
              s({
                ...v
              }), o(v.id);
            }}><PenLine size={13} /></button><button style={{
              background: "var(--surface2)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-xs)",
              padding: "5px 7px",
              color: "var(--red)",
              display: "flex",
              alignItems: "center",
              cursor: "pointer"
            }} onClick={() => l(v.id)}><Trash2 size={13} /></button></div></div>;
      })}{i === "new" && <SpecialForm draft={u} setDraft={s} sounds={t} onSave={g} onCancel={() => {
        o(null), s({});
      }} />}</div>{i !== "new" && <button style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      background: "rgba(245,158,11,0.08)",
      border: "1px dashed rgba(245,158,11,0.35)",
      borderRadius: "var(--radius)",
      padding: "12px",
      color: "var(--accent)",
      fontSize: "0.85rem",
      fontWeight: "500",
      fontFamily: "var(--font-body)",
      cursor: "pointer"
    }} onClick={() => {
      s({
        label: "Спеціальне сповіщення",
        time: "09:00",
        soundId: null
      }), o("new");
    }}><Plus size={15} />Додати сповіщення</button>}</div>;
}

