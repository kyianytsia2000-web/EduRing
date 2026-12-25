import React from 'react';
import { Calendar, CircleCheck, CircleOff, Clock, SkipForward, Sun } from 'lucide-react';
import { formatCountdown } from '../utils/time';
import { AnalogClock } from './AnalogClock.jsx';
import { timeToSeconds } from '../utils/time';
import { SHIFT_NAMES, SHIFT_SHORT, SHIFT_COLORS } from '../utils/shifts';
import { fmtDate } from '../utils/vacation';

const TONES = {
  blue: { color: "var(--blue)", soft: "var(--blue-soft)", stripe: "#4c8dff", glow: "rgba(76,141,255,0.20)" },
  amber: { color: "var(--accent)", soft: "rgba(245,158,11,0.14)", stripe: "#f59e0b", glow: "rgba(245,158,11,0.16)" },
  green: { color: "var(--green)", soft: "var(--green-soft)", stripe: "#12c28f", glow: "rgba(18,194,143,0.18)" },
  red: { color: "var(--red)", soft: "var(--red-soft)", stripe: "#f0605d", glow: "rgba(240,96,93,0.18)" },
  neutral: { color: "var(--text3)", soft: "var(--surface2)", stripe: "#64748b", glow: "rgba(100,116,139,0.14)" }
};

function InfoCard({ tone = "neutral", icon: Icon, label, value, sub, countdown, dot, rows }) {
  const t = TONES[tone];
  return (
    <div className="info-card" style={{ borderLeft: `5px solid ${t.stripe}`, background: `linear-gradient(135deg, ${t.soft} 0%, var(--surface) 70%)` }}>
      <svg className="info-wave" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 74 C 70 34, 150 44, 220 66 S 350 78, 400 42 L400 100 L0 100 Z" fill={t.glow} />
        <path d="M0 88 C 90 62, 180 74, 260 84 S 360 92, 400 70 L400 100 L0 100 Z" fill={t.glow} opacity="0.7" />
      </svg>
      <span className="info-icon" style={{ background: t.soft, color: t.color }}>
        <Icon size={34} />
      </span>
      <div style={{ minWidth: 0, flex: 1, display: "flex", flexDirection: "column", gap: 2, position: "relative" }}>
        <div style={{ fontSize: "0.95rem", color: "var(--text2)", fontWeight: 500 }}>{label}</div>
        {rows ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
            {rows.map((r) => (
              <div key={r.shift} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span className="shift-chip" style={{ background: `${SHIFT_COLORS[r.shift]}33`, color: SHIFT_COLORS[r.shift] }}>{SHIFT_SHORT[r.shift]}</span>
                <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.25rem" }}>{r.title}</span>
                <span style={{ fontSize: "0.92rem", color: "var(--text2)", flex: 1 }}>{r.sub}</span>
                {r.timer && <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.2rem", color: t.color, fontVariantNumeric: "tabular-nums" }}>{r.timer}</span>}
              </div>
            ))}
          </div>
        ) : (
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: "var(--font-display)", fontSize: "2.1rem", fontWeight: 800, lineHeight: 1.15, color: dot ? t.color : "var(--text)" }}>
          {dot && <span style={{ width: 10, height: 10, borderRadius: "50%", background: t.color, flexShrink: 0 }} />}
          <span>{value}</span>
        </div>
        )}
        {!rows && sub && <div style={{ fontSize: "1rem", color: "var(--text2)" }}>{sub}</div>}
        {countdown && (
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 6, color: t.color }}>
            <Clock size={20} />
            {countdown.label && <span style={{ fontSize: "0.88rem", color: "var(--text2)" }}>{countdown.label}</span>}
            <span style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{countdown.value}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function durationText(a, b) {
  const [h1, m1] = String(a).split(":").map(Number);
  const [h2, m2] = String(b).split(":").map(Number);
  const n = h2 * 60 + m2 - (h1 * 60 + m1);
  return n > 0 ? `${n} хв` : "";
}

export function ClockDisplay({ clock, globalEnabled, scheduleName, slots, sounds, vacation }) {
  const onVac = !!vacation && vacation.status === "active";
  const { now, shiftIds, currentList, nextList, breakList, nearestBell } = clock;
  const multi = shiftIds.length > 1;
  const time = now.toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const date = now.toLocaleDateString("uk-UA", { weekday: "long", day: "numeric", month: "long" });
  const dateCap = date.charAt(0).toUpperCase() + date.slice(1);
  const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const shiftTag = (n) => (multi ? ` · ${SHIFT_NAMES[n]}` : "");

  // Картка "Зараз"
  let nowCard;
  if (currentList.length >= 2) {
    nowCard = (
      <InfoCard tone="blue" icon={Calendar} label="Зараз" rows={currentList.map((p) => ({
        shift: p.shift, title: p.currentSlot.label, sub: `до ${p.currentSlot.endTime}`, timer: formatCountdown(p.secondsToEnd)
      }))} />
    );
  } else if (currentList.length === 1) {
    const p = currentList[0];
    nowCard = (
      <InfoCard tone="blue" icon={Calendar} label={`Зараз${shiftTag(p.shift)}`} value={p.currentSlot.label} sub={`до ${p.currentSlot.endTime}`}
        countdown={p.secondsToEnd !== null && p.secondsToEnd >= 0 ? { value: formatCountdown(p.secondsToEnd) } : null} />
    );
  } else if (breakList.length) {
    const p = [...breakList].sort((a, b) => a.secondsToNext - b.secondsToNext)[0];
    nowCard = (
      <InfoCard tone="green" icon={Calendar} label={`Зараз${shiftTag(p.shift)}`} value="Перерва" sub={`до ${p.breakEndsAt.startTime}`}
        countdown={p.secondsToNext !== null && p.secondsToNext >= 0 ? { value: formatCountdown(p.secondsToNext) } : null} />
    );
  } else {
    nowCard = <InfoCard tone="neutral" icon={Calendar} label="Зараз" value="-" sub="Уроків немає" />;
  }

  // Картка "Наступний дзвінок"
  let nextCard;
  if (nextList.length >= 2) {
    nextCard = (
      <InfoCard tone="amber" icon={SkipForward} label="Наступний дзвінок"
        rows={nextList.map((p) => ({ shift: p.shift, title: p.nextSlot.startTime, sub: p.nextSlot.label }))}
        countdown={nearestBell !== null ? { label: "До найближчого дзвінка", value: formatCountdown(nearestBell) } : null} />
    );
  } else if (nextList.length === 1) {
    const p = nextList[0];
    nextCard = (
      <InfoCard tone="amber" icon={SkipForward} label={`Наступний дзвінок${shiftTag(p.shift)}`} value={p.nextSlot.startTime} sub={p.nextSlot.label}
        countdown={p.secondsToNext !== null && p.secondsToNext >= 0 ? { value: formatCountdown(p.secondsToNext) } : null} />
    );
  } else {
    nextCard = <InfoCard tone="neutral" icon={SkipForward} label="Наступний дзвінок" value="-" sub="На сьогодні все" />;
  }

  // Канікули: дзвінки за розкладом мовчать
  if (onVac) {
    nowCard = <InfoCard tone="amber" icon={Sun} label="Зараз" value="Канікули" sub="Дзвінки за розкладом вимкнені" />;
    nextCard = (
      <InfoCard tone="neutral" icon={SkipForward} label="Наступний дзвінок" value="Призупинено"
        sub={vacation.to ? `Повернуться після ${fmtDate(vacation.to)}` : "Доки канікули не вимкнено"} />
    );
  }

  const systemSub = !globalEnabled ? null
    : onVac ? "Тривоги й хвилина мовчання працюють"
    : vacation && vacation.status === "scheduled" ? `Канікули з ${fmtDate(vacation.from)}`
    : null;
  const systemCard = (
    <InfoCard dot tone={globalEnabled ? "green" : "red"} icon={globalEnabled ? CircleCheck : CircleOff}
      label="Система" value={globalEnabled ? "Активна" : "Вимкнена"} sub={systemSub} />
  );

  const list = slots || [];
  const activeIds = new Set(currentList.map((p) => p.currentSlot.id));
  const soundName = (id) => {
    const snd = (sounds || []).find((x) => String(x.id) === String(id));
    return snd ? snd.name : "Без звуку";
  };
  const listShiftIds = [...new Set(list.map((x) => x.shift || 1))].sort();
  const listMulti = listShiftIds.length > 1;
  const groups = listShiftIds.map((n) => ({
    shift: n,
    items: list.filter((x) => (x.shift || 1) === n).sort((a, b) => timeToSeconds(a.startTime) - timeToSeconds(b.startTime))
  }));

  return (
    <div className="home">
      <div className="home-clock">
        <AnalogClock now={now} time={time} date={dateCap} active={globalEnabled} />
      </div>
      <div className="home-cards">
        {nowCard}
        {nextCard}
        {systemCard}
      </div>
      <section className="lesson-list">
        <div className="lesson-head">
          <span style={{ width: 11, height: 11, borderRadius: "50%", background: "var(--blue)", flexShrink: 0 }} />
          <span style={{ fontFamily: "var(--font-display)", fontSize: "1.45rem", fontWeight: 700, flex: 1 }}>
            {scheduleName ? `${scheduleName} розклад` : "Розклад не вибрано"}
          </span>
          <span className="lesson-count">{list.length} уроків{listMulti ? ` · ${listShiftIds.length} зміни` : ""}</span>
        </div>
        {onVac && (
          <div className="vac-banner">
            <Sun size={22} style={{ flexShrink: 0 }} />
            <span><b>Канікули.</b> Дзвінки за розкладом не лунають. Хвилина мовчання, повітряні тривоги та спец. сповіщення працюють.</span>
          </div>
        )}
        {list.length === 0 && <div style={{ padding: "18px 20px", color: "var(--text3)", fontSize: "0.9rem" }}>На сьогодні уроків немає.</div>}
        {groups.map((g) => (
          <React.Fragment key={g.shift}>
            {listMulti && (
              <div className="shift-divider" style={{ color: SHIFT_COLORS[g.shift] }}>
                <span style={{ background: SHIFT_COLORS[g.shift] }} />
                <b>{SHIFT_NAMES[g.shift]}</b>
                <span style={{ background: SHIFT_COLORS[g.shift] }} />
              </div>
            )}
            {g.items.map((slot) => {
              const active = activeIds.has(slot.id);
              const past = !active && timeToSeconds(slot.endTime) <= nowSec;
              return (
                <div key={slot.id} className={`lesson-row${active ? " active" : ""}`} style={{ opacity: onVac ? 0.4 : past ? 0.5 : 1 }}>
                  <div className="lesson-time">
                    <b>{slot.startTime}</b>
                    <span>{slot.endTime}</span>
                  </div>
                  <div className="lesson-info">
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontWeight: 700, fontSize: "1.3rem" }}>{slot.label}</span>
                      {active && <span className="lesson-now">Зараз</span>}
                    </div>
                    <div style={{ fontSize: "0.98rem", color: "var(--text2)", marginTop: 2 }}>
                      {durationText(slot.startTime, slot.endTime)} · {soundName(slot.soundId)}
                    </div>
                  </div>
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </section>
    </div>
  );
}
