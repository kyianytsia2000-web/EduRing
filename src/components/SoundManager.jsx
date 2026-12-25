import React from 'react';
import { Play, Square, Trash2, Upload } from 'lucide-react';

const SOUND_CATEGORY_LABELS = {
  bell: "Дзвоник",
  silence: "Хвилина мовчання",
  special: "Спец. сповіщення",
  alert: "Тривога"
};

export function SoundManager({
  sounds: e,
  onUploadSound: t,
  onDeleteSound: n
}) {
  const r = React.useRef(),
    l = React.useRef(),
    [i, o] = React.useState(null),
    [u, s] = React.useState(!1),
    [c, h] = React.useState("");
  async function m(g) {
    h(""), s(!0);
    try {
      for (const v of Array.from(g)) v.type.startsWith("audio/") && (await t(v, v.name.replace(/\.[^.]+$/, ""), "bell"));
    } catch (v) {
      h(v.message);
    } finally {
      s(!1);
    }
  }
  function y(g) {
    var S;
    if (i === g.id) {
      (S = l.current) == null || S.pause(), o(null);
      return;
    }
    l.current && l.current.pause();
    const v = new Audio(g.url);
    v.onended = () => o(null), v.play(), l.current = v, o(g.id);
  }
  return <div style={{
    display: "flex",
    flexDirection: "column",
    gap: "14px"
  }}><p style={{
      fontSize: "0.82rem",
      color: "var(--text2)",
      lineHeight: 1.5
    }}>Тут - лише твої власні файли (MP3/WAV). Завантаж дзвоник, звук для хвилини мовчання чи спецсповіщення - потім признач його потрібному уроку/моменту у відповідному розділі.</p><div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "8px",
      padding: "24px",
      border: "2px dashed var(--border)",
      borderRadius: "var(--radius)",
      cursor: "pointer",
      background: "var(--surface)",
      opacity: u ? 0.6 : 1
    }} onClick={() => r.current.click()} onDragOver={g => g.preventDefault()} onDrop={g => {
      g.preventDefault(), m(g.dataTransfer.files);
    }}><Upload size={20} color="var(--text3)" /><span style={{
        fontSize: "0.8rem",
        color: "var(--text3)"
      }}>{u ? "Завантаження..." : "MP3 / WAV - перетягніть файл(и) або натисніть"}</span><input ref={r} type="file" accept="audio/*" multiple={!0} hidden={!0} onChange={g => {
        m(g.target.files), g.target.value = "";
      }} /></div>{c && <div style={{
      fontSize: "0.78rem",
      color: "var(--red)"
    }}>{c}</div>}{e.length === 0 ? <div style={{
      fontSize: "0.82rem",
      color: "var(--text3)",
      textAlign: "center",
      padding: "16px"
    }}>Завантажте звуки, щоб дзвінки зазвучали. Підійдуть файли MP3 і WAV</div> : <div style={{
      display: "flex",
      flexDirection: "column",
      gap: "8px"
    }}>{e.map(g => <div style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-sm)",
        padding: "8px 12px"
      }} key={g.id}><button style={{
          width: "28px",
          height: "28px",
          borderRadius: "var(--radius-xs)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "none",
          cursor: "pointer",
          background: i === g.id ? "var(--red-soft)" : "var(--blue-soft)"
        }} onClick={() => y(g)}>{i === g.id ? <Square size={11} color="var(--red)" /> : <Play size={11} color="var(--blue)" />}</button><div style={{
          flex: 1,
          minWidth: 0
        }}><div style={{
            fontSize: "0.83rem",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap"
          }}>{g.name}</div><div style={{
            fontSize: "0.68rem",
            color: "var(--text3)"
          }}>{SOUND_CATEGORY_LABELS[g.category] || g.category}</div></div><button style={{
          background: "var(--red-soft)",
          border: "none",
          borderRadius: "var(--radius-xs)",
          padding: "5px 7px",
          color: "var(--red)",
          cursor: "pointer",
          display: "flex",
          alignItems: "center"
        }} onClick={() => n(g.id)}><Trash2 size={13} /></button></div>)}</div>}<div style={{
      fontSize: "0.75rem",
      color: "var(--text3)",
      background: "var(--surface2)",
      borderRadius: "var(--radius-sm)",
      padding: "8px 12px"
    }}>💡 Призначте звуки уроку в розділі "Розклад", моменту тиші - в "Хвилина мовчання", сповіщенню - в "Спец. сповіщення"</div></div>;
}

