import React from 'react';

// Цифровий годинник у кільці: кільце-контур заповнюється за годину (1 година = 1 коло),
// навколо розходиться м'яка хвиля щосекунди, рівно в момент зміни цифр.
// Коли система вимкнена (active=false): без хвиль і без контуру, лишається порожнє кільце.
const R = 176;
const C = 2 * Math.PI * R;

export function AnalogClock({ now, time, date, active = true }) {
  const m = now.getMinutes();
  const s = now.getSeconds();
  const frac = (m * 60 + s) / 3600;
  const endAngle = (frac * 360 - 90) * (Math.PI / 180);
  const dot = { x: 200 + R * Math.cos(endAngle), y: 200 + R * Math.sin(endAngle) };
  // Нова хвиля з'являється з кожною секундою (key = номер секунди), старі дограють і зникають
  const sec = Math.floor(now.getTime() / 1000);

  return (
    <div className="clock-wrap">
      {active && [sec, sec - 1, sec - 2].map((k) => <span key={k} className="wave" />)}
      <svg viewBox="0 0 400 400" role="img" aria-label="Годинник" style={{ position: "relative", width: "100%", height: "auto", display: "block" }}>
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4c8dff" />
            <stop offset="55%" stopColor="#8b8bff" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <radialGradient id="faceGrad" cx="50%" cy="38%" r="70%">
            <stop offset="0%" stopColor="var(--surface2)" />
            <stop offset="100%" stopColor="var(--face)" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="200" r="194" fill="none" stroke="var(--ring-track)" strokeWidth="1" opacity="0.8" />
        <circle cx="200" cy="200" r={R} fill="none" stroke="var(--ring-track)" strokeWidth="12" />
        {active && <circle cx="200" cy="200" r={R} fill="none" stroke="url(#ringGrad)" strokeWidth="12" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - frac)} transform="rotate(-90 200 200)" />}
        {active && frac > 0.004 && <circle cx={dot.x} cy={dot.y} r="9" fill="#f5a524" stroke="var(--face)" strokeWidth="3" />}
        <circle cx="200" cy="200" r="158" fill="url(#faceGrad)" stroke="var(--border)" strokeWidth="1.5" />
        <text x="200" y="204" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="800" fontSize="62" fill="var(--text)"
          style={{ fontVariantNumeric: "tabular-nums" }}>{time}</text>
        <text x="200" y="244" textAnchor="middle" fontFamily="var(--font-body)" fontWeight="500" fontSize="20" fill="var(--text2)">{date}</text>
      </svg>
    </div>
  );
}
