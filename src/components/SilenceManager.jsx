import React from 'react';
import { Check, PenLine, Plus, Trash2, X } from 'lucide-react';

function SilenceForm({
  draft: e,
  setDraft: t,
  sounds: n,
  onSave: r,
  onCancel: l
}) {
  return <div style={{
    background: "var(--surface)",
    border: "1px solid var(--purple)",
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

export function SilenceManager({
  silenceMoments: e,
  sounds: t,
  onAdd: n,
  onUpdate: r,
  onDelete: l
}) {
  const [i, o] = React.useState(null),
    [u, s] = React.useState({}),
    c = () => {
      s({
        label: "Хвилина мовчання",
        time: "09:00",
        soundId: null
      }), o("new");
    },
    h = () => {
      i === "new" ? n(u) : r(i, u), o(null), s({});
    },
    m = [...(e || [])].sort((y, g) => y.time.localeCompare(g.time));
  return <div style={{
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  }}><div style={{
      display: "flex",
      alignItems: "center",
      gap: "9px"
    }}><span style={{
        fontSize: "1.5rem"
      }}>🕊</span><span style={{
        fontFamily: "var(--font-display)",
        fontSize: "1.05rem",
        fontWeight: "700"
      }}>Хвилина мовчання</span></div><p style={{
      fontSize: "0.82rem",
      color: "var(--text2)",
      lineHeight: 1.5
    }}>{`Моменти вшанування пам'яті. Признач свій звуковий файл у розділі "Налаштування", щоб він тут з'явився у списку.`}</p>{m.length === 0 && i !== "new" && <div style={{
      fontSize: "0.82rem",
      color: "var(--text3)",
      textAlign: "center",
      padding: "20px"
    }}>Немає хвилин мовчання. Додайте першу.</div>}<div style={{
      display: "flex",
      flexDirection: "column",
      gap: "6px"
    }}>{m.map(y => {
        var g;
        return i === y.id ? <SilenceForm draft={u} setDraft={s} sounds={t} onSave={h} onCancel={() => {
          o(null), s({});
        }} key={y.id} /> : <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-sm)",
          padding: "12px 14px",
          gap: "12px",
          ...(y.enabled ? {} : {
            opacity: 0.4,
            borderStyle: "dashed"
          })
        }} key={y.id}><div style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            flex: 1
          }}><div style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.2rem",
              fontWeight: "700",
              color: "var(--purple)",
              minWidth: "50px"
            }}>{y.time}</div><div style={{
              display: "flex",
              flexDirection: "column",
              gap: "2px"
            }}><span style={{
                fontSize: "0.9rem",
                fontWeight: "500"
              }}>{y.label}</span><span style={{
                fontSize: "0.72rem",
                color: "var(--text3)"
              }}>{y.soundId ? ((g = t.find(v => v.id === y.soundId)) == null ? void 0 : g.name) || "Звук видалено" : "🔇 Без звуку"}</span></div></div><div style={{
            display: "flex",
            gap: "6px",
            alignItems: "center"
          }}><button style={{
              fontSize: "0.68rem",
              fontWeight: "600",
              padding: "3px 8px",
              borderRadius: "var(--radius-xs)",
              border: "none",
              cursor: "pointer",
              color: y.enabled ? "var(--green)" : "var(--red)",
              background: y.enabled ? "var(--green-soft)" : "var(--red-soft)"
            }} onClick={() => r(y.id, {
              enabled: !y.enabled
            })}>{y.enabled ? "Увімк" : "Вимк"}</button><button style={{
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
                ...y
              }), o(y.id);
            }}><PenLine size={13} /></button><button style={{
              background: "var(--surface2)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-xs)",
              padding: "5px 7px",
              color: "var(--red)",
              display: "flex",
              alignItems: "center",
              cursor: "pointer"
            }} onClick={() => l(y.id)}><Trash2 size={13} /></button></div></div>;
      })}{i === "new" && <SilenceForm draft={u} setDraft={s} sounds={t} onSave={h} onCancel={() => {
        o(null), s({});
      }} />}</div>{i !== "new" && <button style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      background: "var(--purple-soft)",
      border: "1px dashed rgba(139,92,246,0.4)",
      borderRadius: "var(--radius)",
      padding: "12px",
      color: "var(--purple)",
      fontSize: "0.85rem",
      fontWeight: "500",
      fontFamily: "var(--font-body)",
      cursor: "pointer"
    }} onClick={c}><Plus size={15} />Додати хвилину мовчання</button>}</div>;
}

