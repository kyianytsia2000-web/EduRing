import React from 'react';
import { Bell, MapPin, RefreshCw, ShieldAlert, TriangleAlert } from 'lucide-react';
import { getLocationByUid, getOblasts, getRaions } from '../utils/alertsLocations';

export function AirAlerts({
  alertSettings: e,
  onSaveSettings: t,
  sounds: n = [],
  alertStatus: r
}) {
  const l = getOblasts(),
    [i, o] = React.useState((e == null ? void 0 : e.oblastUid) || null),
    [u, s] = React.useState((e == null ? void 0 : e.raionUid) || null),
    [c, h] = React.useState((e == null ? void 0 : e.soundId) || null),
    [m, y] = React.useState((e == null ? void 0 : e.endSoundId) || null),
    [g, v] = React.useState(""),
    [S, P] = React.useState((e == null ? void 0 : e.enabled) || !1),
    [p, d] = React.useState(!1),
    {
      status: f,
      lastCheck: x,
      loading: j,
      error: E,
      checkNow: C
    } = r,
    z = u || i,
    O = getLocationByUid(z),
    M = i ? getRaions(i) : [];
  async function te() {
    await t({
      enabled: S,
      oblastUid: i,
      raionUid: u,
      soundId: c,
      endSoundId: m,
      apiToken: g || void 0
    }), v(""), d(!0), setTimeout(() => d(!1), 2e3);
  }
  async function deleteToken() {
    await t({
      enabled: S,
      oblastUid: i,
      raionUid: u,
      soundId: c,
      endSoundId: m,
      clearToken: !0
    }), v("");
  }
  const ve = f === "active",
    _ = f === "inactive";
  return <div style={{
    display: "flex",
    flexDirection: "column",
    gap: "14px"
  }}><div style={{
      display: "flex",
      alignItems: "center",
      gap: "10px"
    }}><ShieldAlert size={20} color={ve ? "#ef4444" : "var(--blue)"} /><span style={{
        fontFamily: "var(--font-display)",
        fontSize: "1.05rem",
        fontWeight: "700",
        flex: 1
      }}>Повітряні тривоги</span><a href="https://alerts.in.ua" target="_blank" rel="noopener noreferrer" style={{
        fontSize: "0.68rem",
        color: "var(--text3)",
        textDecoration: "none",
        borderBottom: "1px dashed var(--text3)"
      }}>alerts.in.ua</a></div>{S ? z ? <div style={{
      display: "flex",
      alignItems: "center",
      gap: "14px",
      background: "var(--surface)",
      border: `2px solid ${ve ? "#ef4444" : _ ? "rgba(16,185,129,0.4)" : "var(--border)"}`,
      borderRadius: "var(--radius)",
      padding: "16px 18px",
      transition: "all 0.3s",
      ...(ve ? {
        background: "rgba(239,68,68,0.1)",
        boxShadow: "0 0 20px rgba(239,68,68,0.25)"
      } : {}),
      ...(_ ? {
        background: "rgba(16,185,129,0.08)"
      } : {})
    }}><div style={{
        fontSize: "2.5rem",
        lineHeight: 1,
        flexShrink: 0
      }}>{ve ? "🚨" : _ ? "✅" : "❓"}</div><div style={{
        flex: 1
      }}><div style={{
          fontFamily: "var(--font-display)",
          fontSize: "1.4rem",
          fontWeight: "900",
          color: "var(--text)",
          lineHeight: 1.1
        }}>{ve ? "ТРИВОГА!" : _ ? "Спокійно" : j ? "Перевіряємо…" : "Невідомо"}</div><div style={{
          display: "flex",
          alignItems: "center",
          fontSize: "0.82rem",
          color: "var(--text2)",
          marginTop: "4px"
        }}><MapPin size={11} style={{
            marginRight: 4
          }} />{(O == null ? void 0 : O.name) || "-"}</div>{x && <div style={{
          fontSize: "0.68rem",
          color: "var(--text3)",
          marginTop: "2px"
        }}>{"Оновлено: "}{x.toLocaleTimeString("uk-UA", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
          })}</div>}</div><button onClick={C} disabled={j} style={{
        background: "var(--surface2)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-xs)",
        padding: "7px",
        color: "var(--text2)",
        cursor: "pointer",
        display: "flex",
        alignItems: "center"
      }}><RefreshCw size={14} style={{
          animation: j ? "spin 1s linear infinite" : "none"
        }} /></button></div> : <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "8px",
      padding: "28px",
      background: "var(--surface)",
      border: "1px dashed var(--border)",
      borderRadius: "var(--radius)",
      color: "var(--text3)",
      fontSize: "0.85rem"
    }}><MapPin size={20} color="var(--text3)" />Оберіть область, щоб відстежувати тривоги</div> : <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "8px",
      padding: "28px",
      background: "var(--surface)",
      border: "1px dashed var(--border)",
      borderRadius: "var(--radius)",
      color: "var(--text3)",
      fontSize: "0.85rem"
    }}><ShieldAlert size={20} color="var(--text3)" />Моніторинг вимкнено</div>}{E && <div style={{
      display: "flex",
      alignItems: "center",
      gap: "8px",
      background: "var(--red-soft)",
      border: "1px solid rgba(239,68,68,0.3)",
      borderRadius: "var(--radius-sm)",
      padding: "10px 14px",
      fontSize: "0.8rem",
      color: "var(--red)"
    }}><TriangleAlert size={14} />{"Помилка: "}{E}</div>}<div style={{
      display: "flex",
      flexDirection: "column",
      gap: "12px",
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius)",
      padding: "16px"
    }}><div style={{
        fontFamily: "var(--font-display)",
        fontSize: "0.78rem",
        fontWeight: "600",
        color: "var(--text2)",
        textTransform: "uppercase",
        letterSpacing: "0.08em"
      }}>Налаштування</div><div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "10px"
      }}><div style={{
          display: "flex",
          alignItems: "center",
          gap: "7px",
          fontSize: "0.85rem"
        }}><Bell size={14} />Моніторинг активний</div><button onClick={() => P(I => !I)} style={{
          padding: "5px 14px",
          borderRadius: "var(--radius-xs)",
          border: "1px solid",
          fontSize: "0.78rem",
          fontWeight: "600",
          fontFamily: "var(--font-body)",
          cursor: "pointer",
          background: S ? "var(--green-soft)" : "var(--surface2)",
          borderColor: S ? "rgba(16,185,129,0.35)" : "var(--border)",
          color: S ? "var(--green)" : "var(--text3)"
        }}>{S ? "Увімк" : "Вимк"}</button></div><div style={{
        display: "flex",
        flexDirection: "column",
        gap: "6px"
      }}><label style={{
          fontSize: "0.78rem",
          color: "var(--text2)"
        }}>{"Особистий токен "}<a href="https://devs.alerts.in.ua" target="_blank" rel="noopener noreferrer" style={{
            color: "var(--blue)"
          }}>(отримати на devs.alerts.in.ua)</a></label><div style={{
        display: "flex",
        gap: "8px",
        alignItems: "center"
      }}><input type="password" placeholder={e && e.tokenSaved ? "Токен збережено на цьому комп'ютері" : "Встав токен"} value={g} onChange={I => v(I.target.value)} style={{
          background: "var(--bg2)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-xs)",
          padding: "7px 10px",
          color: "var(--text)",
          fontSize: "0.85rem",
          flex: 1,
          minWidth: 0
        }} />{e && e.tokenSaved ? <button type="button" onClick={deleteToken} style={{
          background: "transparent",
          border: "1px solid rgba(239,68,68,0.45)",
          borderRadius: "var(--radius-xs)",
          padding: "7px 12px",
          color: "#ef4444",
          fontSize: "0.8rem",
          fontWeight: 600,
          whiteSpace: "nowrap",
          cursor: "pointer"
        }}>Видалити токен</button> : null}</div><div style={{
        fontSize: "0.7rem",
        color: "var(--text3)",
        lineHeight: 1.4
      }}>{"Кожен користувач вводить власний токен. Він зберігається лише на цьому комп'ютері й не передається разом із програмою."}</div></div><div style={{
        display: "flex",
        flexDirection: "column",
        gap: "6px"
      }}><label style={{
          fontSize: "0.78rem",
          color: "var(--text2)"
        }}>Область / місто</label><select value={i || ""} onChange={I => {
          o(I.target.value ? Number(I.target.value) : null), s(null);
        }} style={{
          background: "var(--bg2)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-xs)",
          padding: "7px 10px",
          color: "var(--text)",
          fontSize: "0.85rem",
          fontFamily: "var(--font-body)",
          cursor: "pointer",
          width: "100%"
        }}><option value="">- Оберіть область -</option><optgroup label="Міста">{l.filter(I => I.type === "city").map(I => <option value={I.uid} key={I.uid}>{I.name}</option>)}</optgroup><optgroup label="Області">{l.filter(I => I.type === "oblast").map(I => <option value={I.uid} key={I.uid}>{I.name}</option>)}</optgroup></select></div>{i && M.length > 0 && <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "6px"
      }}><label style={{
          fontSize: "0.78rem",
          color: "var(--text2)"
        }}>{"Район "}<span style={{
            fontSize: "0.7rem",
            color: "var(--text3)"
          }}>(необов'язково)</span></label><select value={u || ""} onChange={I => {
          s(I.target.value ? Number(I.target.value) : null);
        }} style={{
          background: "var(--bg2)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-xs)",
          padding: "7px 10px",
          color: "var(--text)",
          fontSize: "0.85rem",
          fontFamily: "var(--font-body)",
          cursor: "pointer",
          width: "100%"
        }}><option value="">- Вся область -</option>{M.map(I => <option value={I.uid} key={I.uid}>{I.name}</option>)}</select></div>}<div style={{
        display: "flex",
        flexDirection: "column",
        gap: "6px"
      }}><label style={{
          fontSize: "0.78rem",
          color: "var(--text2)"
        }}>Звук при тривозі</label><select value={c || ""} onChange={I => h(I.target.value ? Number(I.target.value) : null)} style={{
          background: "var(--bg2)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-xs)",
          padding: "7px 10px",
          color: "var(--text)",
          fontSize: "0.85rem",
          width: "100%"
        }}><option value="">- Без звуку -</option>{n.map(I => <option value={I.id} key={I.id}>{I.name}</option>)}</select>{n.length === 0 && <div style={{
          fontSize: "0.75rem",
          color: "var(--text3)"
        }}>Спочатку завантаж звук у розділі "Налаштування"</div>}</div><div style={{
        display: "flex",
        flexDirection: "column",
        gap: "6px"
      }}><label style={{
          fontSize: "0.78rem",
          color: "var(--text2)"
        }}>Звук при відбої</label><select value={m || ""} onChange={I => y(I.target.value ? Number(I.target.value) : null)} style={{
          background: "var(--bg2)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-xs)",
          padding: "7px 10px",
          color: "var(--text)",
          fontSize: "0.85rem",
          width: "100%"
        }}><option value="">- Без звуку -</option>{n.map(I => <option value={I.id} key={I.id}>{I.name}</option>)}</select></div><div style={{
        display: "flex",
        alignItems: "center",
        gap: 10
      }}><button onClick={te} style={{
          flex: 1,
          background: "var(--blue-soft)",
          border: "1px solid var(--blue)",
          borderRadius: "var(--radius-xs)",
          padding: "9px",
          color: "var(--blue)",
          fontSize: "0.82rem",
          fontWeight: "600",
          fontFamily: "var(--font-body)",
          cursor: "pointer"
        }}>Зберегти налаштування</button>{p && <span style={{
          fontSize: 12,
          color: "var(--green)"
        }}>✓ Збережено</span>}</div></div><div style={{
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius)",
      padding: "14px",
      display: "flex",
      flexDirection: "column",
      gap: "8px"
    }}><div style={{
        fontSize: "0.82rem",
        fontWeight: "600",
        color: "var(--text2)"
      }}>ℹ️ Як це працює</div><div style={{
        fontSize: "0.78rem",
        color: "var(--text3)",
        lineHeight: 1.55
      }}>Додаток (не браузер) перевіряє статус тривоги через офіційний API alerts.in.ua кожні 6 секунд.</div><div style={{
        display: "flex",
        alignItems: "center",
        gap: "6px",
        fontSize: "0.75rem",
        color: "var(--text3)",
        flexWrap: "wrap"
      }}><span>Дані надані сервісом</span><a href="https://alerts.in.ua" target="_blank" rel="noopener noreferrer" style={{
          color: "var(--blue)",
          textDecoration: "none"
        }}>alerts.in.ua</a><span>- волонтерський проєкт України 🇺🇦</span></div></div></div>;
}

