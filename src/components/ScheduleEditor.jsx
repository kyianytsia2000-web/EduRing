import React from 'react';
import { Check, ChevronDown, ChevronUp, PenLine, Play, Plus, Trash2, X } from 'lucide-react';
import { previewSound } from '../utils/audio';

const DAY_SHORT = {
  1: "Пн",
  2: "Вт",
  3: "Ср",
  4: "Чт",
  5: "Пт",
  6: "Сб",
  0: "Нд"
};

const DAY_FULL = {
  1: "Понеділок",
  2: "Вівторок",
  3: "Середа",
  4: "Четвер",
  5: "П'ятниця",
  6: "Субота",
  0: "Неділя"
};

const DAYS_ORDER = [1, 2, 3, 4, 5, 6, 0];

import { SHIFT_NAMES, SHIFT_SHORT, SHIFT_COLORS } from '../utils/shifts';

function toMinutesB(e) {
  const [t, n] = e.split(":").map(Number);
  return t * 60 + n;
}

function nowMinutesB() {
  const e = new Date();
  return e.getHours() * 60 + e.getMinutes();
}

function breakLabelB(e, t) {
  const n = toMinutesB(t) - toMinutesB(e);
  return n > 0 ? `${n} хв` : "";
}

function SlotEditor({
  slot: e,
  sounds: t,
  onSave: n,
  onCancel: r
}) {
  const [l, i] = React.useState({
    ...e
  });
  return <div style={{
    background: "var(--surface)",
    border: "1px solid var(--accent)",
    borderRadius: "var(--radius)",
    padding: "13px",
    display: "flex",
    flexDirection: "column",
    gap: "10px"
  }}><div style={{
      display: "grid",
      gridTemplateColumns: "110px 1fr",
      gap: "7px 12px",
      alignItems: "start"
    }}><label style={{
        fontSize: "0.77rem",
        color: "var(--text2)",
        paddingTop: "7px"
      }}>Назва</label><input style={{
        background: "var(--bg2)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-xs)",
        padding: "6px 9px",
        color: "var(--text)",
        fontSize: "0.83rem",
        width: "100%"
      }} value={l.label} onChange={o => i(u => ({
        ...u,
        label: o.target.value
      }))} /><label style={{
        fontSize: "0.77rem",
        color: "var(--text2)",
        paddingTop: "7px"
      }}>Початок</label><input type="time" style={{
        background: "var(--bg2)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-xs)",
        padding: "6px 9px",
        color: "var(--text)",
        fontSize: "0.83rem",
        width: "100%"
      }} value={l.startTime} onChange={o => i(u => ({
        ...u,
        startTime: o.target.value
      }))} /><label style={{
        fontSize: "0.77rem",
        color: "var(--text2)",
        paddingTop: "7px"
      }}>Кінець</label><input type="time" style={{
        background: "var(--bg2)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-xs)",
        padding: "6px 9px",
        color: "var(--text)",
        fontSize: "0.83rem",
        width: "100%"
      }} value={l.endTime} onChange={o => i(u => ({
        ...u,
        endTime: o.target.value
      }))} /><label style={{
        fontSize: "0.77rem",
        color: "var(--text2)",
        paddingTop: "7px"
      }}>Звук</label><div style={{ display: "flex", gap: "8px", alignItems: "center" }}><select style={{
        background: "var(--bg2)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-xs)",
        padding: "6px 9px",
        color: "var(--text)",
        fontSize: "0.83rem",
        width: "100%"
      }} value={l.soundId || ""} onChange={o => i(u => ({
        ...u,
        soundId: o.target.value ? Number(o.target.value) : null
      }))}><option value="">- Без звуку -</option>{t.map(o => <option value={o.id} key={o.id}>{o.name}</option>)}</select><button type="button" title="Програти звук" disabled={!l.soundId} onClick={() => { const snd = t.find(x => x.id === l.soundId); if (snd) previewSound(snd.url); }} style={{
        display: "flex", alignItems: "center", gap: "6px", flexShrink: 0, background: "var(--blue-soft)", border: "1px solid var(--blue)", color: "var(--blue)",
        borderRadius: "var(--radius-xs)", padding: "6px 12px", fontSize: "0.78rem", fontWeight: 600, cursor: l.soundId ? "pointer" : "default", opacity: l.soundId ? 1 : 0.45, whiteSpace: "nowrap"
      }}><Play size={13} />Програти звук</button></div><label style={{
        fontSize: "0.77rem",
        color: "var(--text2)",
        paddingTop: "7px"
      }}>Дзвінки</label><div style={{
        display: "flex",
        flexDirection: "column",
        gap: "5px",
        paddingTop: "4px"
      }}><label style={{
          display: "flex",
          alignItems: "center",
          gap: "7px",
          cursor: "pointer"
        }}><input type="checkbox" checked={l.startSound !== !1} onChange={o => i(u => ({
            ...u,
            startSound: o.target.checked
          }))} style={{
            accentColor: "var(--green)"
          }} /><span style={{
            fontSize: "0.8rem",
            color: "var(--text2)"
          }}>На початок уроку</span></label><label style={{
          display: "flex",
          alignItems: "center",
          gap: "7px",
          cursor: "pointer"
        }}><input type="checkbox" checked={l.endSound !== !1} onChange={o => i(u => ({
            ...u,
            endSound: o.target.checked
          }))} style={{
            accentColor: "var(--green)"
          }} /><span style={{
            fontSize: "0.8rem",
            color: "var(--text2)"
          }}>На кінець уроку</span></label></div></div><div style={{
      display: "flex",
      gap: "8px"
    }}><button style={{
        display: "flex",
        alignItems: "center",
        gap: "5px",
        flex: 1,
        justifyContent: "center",
        background: "var(--green-soft)",
        border: "1px solid rgba(16,185,129,0.3)",
        borderRadius: "var(--radius-xs)",
        padding: "7px",
        color: "var(--green)",
        fontSize: "0.8rem",
        fontFamily: "var(--font-body)",
        cursor: "pointer"
      }} onClick={() => n(l)}><Check size={13} />Зберегти</button><button style={{
        display: "flex",
        alignItems: "center",
        gap: "5px",
        flex: 1,
        justifyContent: "center",
        background: "var(--surface2)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-xs)",
        padding: "7px",
        color: "var(--text2)",
        fontSize: "0.8rem",
        fontFamily: "var(--font-body)",
        cursor: "pointer"
      }} onClick={r}><X size={13} />Скасувати</button></div></div>;
}

function NewScheduleForm({
  draft: e,
  setDraft: t,
  onSave: n,
  onCancel: r
}) {
  const l = ["#3b82f6", "#f59e0b", "#10b981", "#8b5cf6", "#ef4444", "#ec4899"];
  return <div style={{
    background: "var(--surface)",
    border: "1px solid var(--accent)",
    borderRadius: "var(--radius)",
    padding: "13px",
    display: "flex",
    flexDirection: "column",
    gap: "10px"
  }}><input placeholder="Назва типу розкладу (напр. Дистанційний)" style={{
      background: "var(--bg2)",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius-xs)",
      padding: "7px 10px",
      color: "var(--text)",
      fontSize: "0.85rem",
      width: "100%"
    }} value={e.name || ""} onChange={i => t(o => ({
      ...o,
      name: i.target.value
    }))} /><div style={{
      display: "flex",
      gap: "6px"
    }}>{l.map(i => <button onClick={() => t(o => ({
        ...o,
        color: i
      }))} style={{
        width: 24,
        height: 24,
        borderRadius: "50%",
        background: i,
        border: e.color === i ? "2px solid #fff" : "2px solid transparent",
        cursor: "pointer"
      }} key={i} />)}</div><div style={{
      display: "flex",
      gap: "8px"
    }}><button style={{
        display: "flex",
        alignItems: "center",
        gap: "5px",
        flex: 1,
        justifyContent: "center",
        background: "var(--green-soft)",
        border: "1px solid rgba(16,185,129,0.3)",
        borderRadius: "var(--radius-xs)",
        padding: "7px",
        color: "var(--green)",
        fontSize: "0.8rem",
        fontFamily: "var(--font-body)",
        cursor: "pointer"
      }} onClick={n}><Check size={13} />Створити</button><button style={{
        display: "flex",
        alignItems: "center",
        gap: "5px",
        flex: 1,
        justifyContent: "center",
        background: "var(--surface2)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-xs)",
        padding: "7px",
        color: "var(--text2)",
        fontSize: "0.8rem",
        fontFamily: "var(--font-body)",
        cursor: "pointer"
      }} onClick={r}><X size={13} />Скасувати</button></div></div>;
}

export function ScheduleEditor({
  schedules: e,
  sounds: t,
  weekTemplate: n,
  autoSchedule: r,
  onUpdateSlot: l,
  onDeleteSlot: i,
  onAddSlot: o,
  onReorderSlots: u,
  onUpdateDay: s,
  onToggleAutoSchedule: c,
  onApplyAll: h,
  onAddSchedule: m,
  onDeleteSchedule: y
}) {
  const g = new Date().getDay(),
    [v, S] = React.useState(g),
    [P, p] = React.useState(null),
    [SH, setSH] = React.useState(1),
    [d, f] = React.useState(!1),
    [x, j] = React.useState({
      name: "",
      color: "#8b5cf6"
    }),
    E = nowMinutesB(),
    C = (n || {})[v] || {
      scheduleId: v !== 0 && v !== 6 ? "normal" : null,
      isWorkday: v !== 0 && v !== 6,
      shifts: [1, 2, 3]
    },
    dayShifts = Array.isArray(C.shifts) ? C.shifts : [1, 2, 3],
    z = e[C.scheduleId],
    O = Object.keys(e),
    M = (_, I) => {
      if (!z) return;
      const V = z.slots.filter(w => (w.shift || 1) === SH),
        ne = V.findIndex(w => w.id === _),
        ie = ne + I;
      ie < 0 || ie >= V.length || ([V[ne], V[ie]] = [V[ie], V[ne]], u(C.scheduleId, V.map(w => w.id)));
    },
    shiftsUsed = z ? [...new Set(z.slots.map(w => w.shift || 1))] : [],
    te = z ? z.slots.filter(w => (w.shift || 1) === SH).sort((_, I) => toMinutesB(_.startTime) - toMinutesB(I.startTime)) : [];
  async function ve() {
    x.name.trim() && (await m(x.name.trim(), x.color), f(!1), j({
      name: "",
      color: "#8b5cf6"
    }));
  }
  return <div style={{
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  }}><div style={{
      display: "flex",
      alignItems: "center",
      gap: "8px",
      flexWrap: "wrap"
    }}><span style={{
        fontSize: "0.78rem",
        color: "var(--text3)"
      }}>Типи розкладу:</span>{O.map(_ => <div style={{
        display: "flex",
        alignItems: "center",
        gap: "4px",
        background: "var(--surface2)",
        borderRadius: "var(--radius)",
        padding: "3px 4px 3px 10px",
        border: `1px solid ${e[_].color}44`
      }} key={_}><span style={{
          fontSize: "0.75rem",
          color: e[_].color,
          fontWeight: 600
        }}>{e[_].name}</span>{O.length > 1 && <button onClick={() => {
          confirm(`Видалити тип розкладу "${e[_].name}"? Дні, де він застосований, лишаться без розкладу.`) && y(_);
        }} style={{
          background: "none",
          border: "none",
          color: "var(--text3)",
          cursor: "pointer",
          padding: 2,
          display: "flex"
        }}><X size={11} /></button>}</div>)}{!d && <button onClick={() => f(!0)} style={{
        display: "flex",
        alignItems: "center",
        gap: 4,
        background: "none",
        border: "1px dashed var(--border)",
        borderRadius: "var(--radius)",
        padding: "3px 10px",
        color: "var(--text3)",
        fontSize: "0.75rem",
        cursor: "pointer"
      }}><Plus size={11} />Новий тип</button>}</div>{d && <NewScheduleForm draft={x} setDraft={j} onSave={ve} onCancel={() => f(!1)} />}<div style={{
      display: "flex",
      gap: "4px",
      borderBottom: "1px solid var(--border)",
      paddingBottom: "10px"
    }}>{DAYS_ORDER.map(_ => {
        const I = (n || {})[_] || {},
          V = e[I.scheduleId],
          ne = _ === v,
          ie = _ === g,
          w = !I.isWorkday;
        return <button onClick={() => S(_)} style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "3px",
          flex: 1,
          padding: "8px 4px",
          borderRadius: "var(--radius-sm)",
          border: "1px solid",
          cursor: "pointer",
          transition: "all 0.15s",
          position: "relative",
          borderColor: ne ? (V == null ? void 0 : V.color) || "var(--blue)" : "var(--border)",
          background: ne ? `${(V == null ? void 0 : V.color) || "#3b82f6"}18` : "var(--surface)",
          opacity: w && !ne ? 0.45 : 1
        }} key={_}><span style={{
            fontFamily: "var(--font-display)",
            fontSize: "0.72rem",
            fontWeight: "700",
            color: ne ? (V == null ? void 0 : V.color) || "var(--blue)" : "var(--text2)"
          }}>{DAY_SHORT[_]}</span>{ie && <div style={{
            width: 5,
            height: 5,
            borderRadius: "50%",
            background: "var(--blue)"
          }} />}{!ie && V && !w && <div style={{
            width: 5,
            height: 5,
            borderRadius: "50%",
            background: V.color
          }} />}{w && !ne && <span style={{
            fontSize: "0.55rem",
            color: "var(--text3)"
          }}>вих</span>}</button>;
      })}</div><div style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "10px",
      flexWrap: "wrap"
    }}><div style={{
        display: "flex",
        alignItems: "center",
        gap: "8px"
      }}><span style={{
          fontFamily: "var(--font-display)",
          fontSize: "1rem",
          fontWeight: "700"
        }}>{DAY_FULL[v]}</span>{v === g && <span style={{
          fontSize: "0.65rem",
          background: "var(--blue)",
          color: "#fff",
          padding: "2px 7px",
          borderRadius: "var(--radius-xs)",
          fontWeight: "600"
        }}>Сьогодні</span>}</div><div style={{
        display: "flex",
        alignItems: "center",
        gap: "8px"
      }}><button onClick={() => s(v, {
          isWorkday: !C.isWorkday
        })} style={{
          padding: "6px 14px",
          borderRadius: "var(--radius-xs)",
          border: "2px solid",
          fontSize: "0.8rem",
          fontWeight: "700",
          fontFamily: "var(--font-body)",
          cursor: "pointer",
          transition: "all 0.2s",
          background: C.isWorkday ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.12)",
          borderColor: C.isWorkday ? "var(--green)" : "var(--red)",
          color: C.isWorkday ? "var(--green)" : "var(--red)"
        }}>{C.isWorkday ? "✓ Робочий день" : "✕ Вихідний день"}</button>{C.isWorkday && <select value={C.scheduleId || ""} onChange={_ => s(v, {
          scheduleId: _.target.value
        })} style={{
          background: "var(--bg2)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-xs)",
          padding: "6px 10px",
          color: "var(--text)",
          fontSize: "0.82rem",
          fontFamily: "var(--font-body)",
          cursor: "pointer"
        }}>{O.map(_ => <option value={_} key={_}>{e[_].name}</option>)}</select>}{C.isWorkday && shiftsUsed.length > 1 && <div style={{ display: "flex", alignItems: "center", gap: 6 }} title="Які зміни працюють цього дня"><span style={{ fontSize: "0.74rem", color: "var(--text3)" }}>Працюють:</span>{[...shiftsUsed].sort().map(n => { const on = dayShifts.includes(n); return <button key={n} onClick={() => s(v, { shifts: on ? dayShifts.filter(x => x !== n) : [...dayShifts, n] })} style={{ padding: "5px 11px", borderRadius: "var(--radius-xs)", border: "2px solid", fontSize: "0.78rem", fontWeight: 700, fontFamily: "var(--font-body)", cursor: "pointer", background: on ? `${SHIFT_COLORS[n]}22` : "transparent", borderColor: on ? SHIFT_COLORS[n] : "var(--border)", color: on ? SHIFT_COLORS[n] : "var(--text3)" }}>{SHIFT_SHORT[n]}</button>; })}</div>}</div></div><div style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "10px",
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius-sm)",
      padding: "10px 14px",
      flexWrap: "wrap"
    }}><div><span style={{
          fontSize: "0.85rem",
          fontWeight: "600"
        }}>Авто-перемикання</span><span style={{
          fontSize: "0.78rem",
          color: "var(--text3)"
        }}>{" - щодня автоматично"}</span></div><button onClick={c} style={{
        padding: "5px 12px",
        borderRadius: "var(--radius-xs)",
        border: "1px solid",
        fontSize: "0.78rem",
        fontWeight: "600",
        fontFamily: "var(--font-body)",
        cursor: "pointer",
        background: r ? "var(--green-soft)" : "var(--surface2)",
        borderColor: r ? "rgba(16,185,129,0.35)" : "var(--border)",
        color: r ? "var(--green)" : "var(--text3)"
      }}>{r ? "Увімк" : "Вимк"}</button></div>{C.isWorkday ? z ? <><div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{[1, 2, 3].map(n => { const on = SH === n; const cnt = z.slots.filter(w => (w.shift || 1) === n).length; return <button key={n} onClick={() => { setSH(n); p(null); }} style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 18px", borderRadius: "var(--radius-sm)", border: "2px solid", fontSize: "0.92rem", fontWeight: 700, fontFamily: "var(--font-body)", cursor: "pointer", background: on ? `${SHIFT_COLORS[n]}22` : "var(--surface)", borderColor: on ? SHIFT_COLORS[n] : "var(--border)", color: on ? SHIFT_COLORS[n] : "var(--text2)" }}>{SHIFT_NAMES[n]}<span style={{ fontSize: "0.72rem", fontWeight: 600, padding: "1px 8px", borderRadius: 10, background: on ? SHIFT_COLORS[n] : "var(--surface2)", color: on ? "#fff" : "var(--text3)" }}>{cnt}</span></button>; })}</div><div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between"
      }}><span style={{
          fontSize: "0.85rem",
          fontWeight: "600"
        }}>{SHIFT_NAMES[SH] + " - "}<span style={{
            color: z.color
          }}>{z.name}</span><span style={{
            fontSize: "0.72rem",
            color: "var(--text3)",
            fontWeight: "400"
          }}>{" "}{te.length}{" уроків"}</span></span><button onClick={() => {
          const _ = te[te.length - 1];
          o(C.scheduleId, {
            startTime: (_ == null ? void 0 : _.endTime) || "08:00",
            endTime: "09:00",
            shift: SH
          });
        }} style={{
          display: "flex",
          alignItems: "center",
          gap: "5px",
          background: "var(--surface2)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-xs)",
          padding: "5px 10px",
          fontSize: "0.76rem",
          color: "var(--text2)",
          fontFamily: "var(--font-body)",
          cursor: "pointer"
        }}><Plus size={13} />Додати урок</button></div><div style={{
        display: "flex",
        flexDirection: "column",
        gap: "4px"
      }}>{te.length === 0 && <div style={{
          fontSize: "0.8rem",
          color: "var(--text3)",
          padding: "16px",
          textAlign: "center"
        }}>Немає уроків у цій зміні. Натисніть "Додати урок".</div>}{te.map((_, I) => {
          const V = toMinutesB(_.startTime),
            ne = toMinutesB(_.endTime),
            ie = E >= V && E < ne,
            w = E >= ne,
            N = t.find(L => L.id === _.soundId);
          return P === _.id ? <SlotEditor slot={_} sounds={t} onSave={L => {
            l(_.id, L), p(null);
          }} onCancel={() => p(null)} key={_.id} /> : <div style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-sm)",
            padding: "9px 12px",
            overflow: "hidden",
            ...(ie ? {
              background: "rgba(59,130,246,0.09)",
              borderColor: "rgba(59,130,246,0.4)"
            } : {}),
            ...(w && !ie ? {
              opacity: 0.38
            } : {}),
            ...(_.enabled ? {} : {
              opacity: 0.3,
              borderStyle: "dashed"
            })
          }} key={_.id}>{ie && <div style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: "3px",
              background: "var(--blue)"
            }} />}<div style={{
              display: "flex",
              flexDirection: "column",
              gap: "1px"
            }}><button style={{
                background: "none",
                color: "var(--text3)",
                padding: "1px 3px",
                border: "none",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                borderRadius: "var(--radius-xs)"
              }} onClick={() => M(_.id, -1)} disabled={I === 0}><ChevronUp size={11} /></button><button style={{
                background: "none",
                color: "var(--text3)",
                padding: "1px 3px",
                border: "none",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                borderRadius: "var(--radius-xs)"
              }} onClick={() => M(_.id, 1)} disabled={I === te.length - 1}><ChevronDown size={11} /></button></div><div style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "1px",
              minWidth: "44px"
            }}><span style={{
                fontFamily: "var(--font-display)",
                fontSize: "0.7rem",
                fontWeight: "700",
                color: "var(--text)"
              }}>{_.startTime}</span><span style={{
                fontSize: "0.58rem",
                color: "var(--text3)",
                lineHeight: 1
              }}>–</span><span style={{
                fontFamily: "var(--font-display)",
                fontSize: "0.7rem",
                color: "var(--text3)"
              }}>{_.endTime}</span></div><div style={{
              flex: 1,
              minWidth: 0
            }}><div style={{
                display: "flex",
                alignItems: "center",
                gap: "8px"
              }}><span style={{
                  fontSize: "0.88rem",
                  fontWeight: "500"
                }}>{_.label}</span>{ie && <span style={{
                  fontSize: "0.6rem",
                  color: "var(--blue)",
                  fontWeight: "600"
                }}>● Зараз</span>}</div><div style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                marginTop: "2px"
              }}><span style={{
                  fontSize: "0.68rem",
                  color: "var(--text3)"
                }}>{breakLabelB(_.startTime, _.endTime)}</span><span style={{
                  fontSize: "0.68rem",
                  color: "var(--text3)"
                }}>{N ? N.name : "Без звуку"}</span></div></div><div style={{
              display: "flex",
              gap: "4px",
              alignItems: "center"
            }}><button title={N ? "Програти звук" : "Звук не вибрано"} disabled={!N} style={{
                display: "flex", alignItems: "center", gap: "5px", background: "var(--blue-soft)", border: "1px solid var(--blue)", color: "var(--blue)",
                borderRadius: "var(--radius-xs)", padding: "5px 10px", fontSize: "0.72rem", fontWeight: 600, cursor: N ? "pointer" : "default", opacity: N ? 1 : 0.4, whiteSpace: "nowrap"
              }} onClick={() => N && previewSound(N.url)}><Play size={12} />Програти звук</button><button style={{
                width: "28px",
                height: "28px",
                borderRadius: "var(--radius-xs)",
                border: "1px solid",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                background: _.enabled ? "var(--green-soft)" : "var(--red-soft)",
                borderColor: _.enabled ? "rgba(16,185,129,0.3)" : "rgba(239,68,68,0.25)"
              }} onClick={() => l(_.id, {
                enabled: !_.enabled
              })}>{_.enabled ? "🔔" : "🔕"}</button><button style={{
                background: "var(--surface2)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-xs)",
                padding: "5px 6px",
                color: "var(--text2)",
                display: "flex",
                alignItems: "center",
                cursor: "pointer"
              }} onClick={() => p(_.id)}><PenLine size={12} /></button><button style={{
                background: "var(--surface2)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-xs)",
                padding: "5px 6px",
                color: "var(--red)",
                display: "flex",
                alignItems: "center",
                cursor: "pointer"
              }} onClick={() => i(_.id)}><Trash2 size={12} /></button></div></div>;
        })}</div></> : <div style={{
      textAlign: "center",
      padding: "24px",
      color: "var(--text3)",
      fontSize: "0.85rem"
    }}>Оберіть тип розкладу вище</div> : <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "8px",
      padding: "32px 20px",
      background: "rgba(239,68,68,0.05)",
      border: "2px dashed rgba(239,68,68,0.3)",
      borderRadius: "var(--radius)"
    }}><span style={{
        fontSize: "2.5rem"
      }}>🌙</span><div style={{
        fontFamily: "var(--font-display)",
        fontSize: "1rem",
        fontWeight: "700",
        color: "var(--red)"
      }}>Вихідний день</div><span style={{
        fontSize: "0.82rem",
        color: "var(--text3)",
        marginBottom: "8px"
      }}>Дзвінки не спрацьовують</span><button onClick={() => s(v, {
        isWorkday: !0
      })} style={{
        padding: "9px 20px",
        borderRadius: "var(--radius-xs)",
        border: "2px solid var(--green)",
        background: "rgba(16,185,129,0.12)",
        color: "var(--green)",
        fontSize: "0.85rem",
        fontWeight: "700",
        fontFamily: "var(--font-body)",
        cursor: "pointer"
      }}>✓ Зробити робочим днем</button></div>}</div>;
}

