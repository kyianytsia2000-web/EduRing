import React from 'react';
import { nowSeconds, timeToSeconds } from '../utils/time';
import { playWithPriority } from '../utils/audioBus';

// Вікно пріоритету: дзвінки, що припадають на нього, пропускаються
const SILENCE_WINDOW_S = 90;
const SPECIAL_WINDOW_S = 60;

function playSoundById(id, sounds, priority) {
  if (!id) return;
  const snd = sounds.find((r) => r.id === id);
  if (snd) playWithPriority(snd.url, priority, "звук");
}

// Розбір однієї зміни: який урок іде, який наступний, чи перерва
function analyzeShift(shiftSlots, c, h) {
  const sorted = [...shiftSlots].sort((a, b) => timeToSeconds(a.startTime) - timeToSeconds(b.startTime));
  let currentSlot = null, nextSlot = null, secondsToNext = null, secondsToEnd = null, isBreak = false, breakEndsAt = null;
  for (const d of sorted) {
    if (h >= timeToSeconds(d.startTime) && h < timeToSeconds(d.endTime)) {
      currentSlot = d; secondsToEnd = timeToSeconds(d.endTime) - h; break;
    }
  }
  if (!currentSlot) {
    for (let d = 0; d < sorted.length - 1; d++) {
      if (h >= timeToSeconds(sorted[d].endTime) && h < timeToSeconds(sorted[d + 1].startTime)) {
        isBreak = true; breakEndsAt = sorted[d + 1]; break;
      }
    }
  }
  for (const d of sorted) {
    if (timeToSeconds(d.startTime) > h) { nextSlot = d; secondsToNext = timeToSeconds(d.startTime) - h; break; }
  }
  return { currentSlot, nextSlot, secondsToNext, secondsToEnd, isBreak, breakEndsAt };
}

export function useBellClock(slots, silenceMoments, specialAlerts, sounds, globalEnabled) {
  const [now, setNow] = React.useState(new Date());
  const fired = React.useRef(new Set());
  const day = React.useRef(null);

  React.useEffect(() => {
    // Тик рівно на межі секунди (а не "приблизно раз на 1000 мс"), щоб цифри
    // і пульсація годинника змінювались у такт із справжніми секундами.
    let id;
    const schedule = () => { id = setTimeout(() => { setNow(new Date()); schedule(); }, 1000 - (Date.now() % 1000) + 15); };
    schedule();
    return () => clearTimeout(id);
  }, []);

  React.useEffect(() => {
    const d = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    if (day.current !== d) { fired.current = new Set(); day.current = d; }
  }, [now]);

  // Запасне відтворення, якщо відкрито не в Electron (у додатку дзвінки
  // рахує головний процес, див. server/bells.js)
  React.useEffect(() => {
    if ((typeof window !== "undefined" && window.eduringDesktop) || !globalEnabled) return;
    const cs = nowSeconds();
    const blocked = (t) =>
      (silenceMoments || []).some((m) => m.enabled && t >= timeToSeconds(m.time) && t <= timeToSeconds(m.time) + SILENCE_WINDOW_S) ||
      (specialAlerts || []).some((a) => a.enabled && t >= timeToSeconds(a.time) && t <= timeToSeconds(a.time) + SPECIAL_WINDOW_S);
    slots.forEach((f) => {
      if (!f.enabled) return;
      [[f.startTime, f.startSound], [f.endTime, f.endSound]].forEach(([time, flag]) => {
        if (flag === false) return;
        const t = timeToSeconds(time);
        const key = `b_${t}`;
        if (Math.abs(cs - t) <= 1 && !fired.current.has(key)) {
          fired.current.add(key);
          if (!blocked(t)) playSoundById(f.soundId, sounds, 1);
        }
      });
    });
    (silenceMoments || []).forEach((f) => {
      if (!f.enabled) return;
      const key = `sm_${f.id}`;
      if (Math.abs(cs - timeToSeconds(f.time)) <= 1 && !fired.current.has(key)) { fired.current.add(key); playSoundById(f.soundId, sounds, 2); }
    });
    (specialAlerts || []).forEach((f) => {
      if (!f.enabled) return;
      const key = `sa_${f.id}`;
      if (Math.abs(cs - timeToSeconds(f.time)) <= 1 && !fired.current.has(key)) { fired.current.add(key); playSoundById(f.soundId, sounds, 2); }
    });
  }, [now, slots, silenceMoments, specialAlerts, sounds, globalEnabled]);

  const h = nowSeconds();
  const shiftIds = [...new Set(slots.map((s) => s.shift || 1))].sort();
  const perShift = shiftIds.map((shift) => ({ shift, ...analyzeShift(slots.filter((s) => (s.shift || 1) === shift), h, h) }));
  const currentList = perShift.filter((p) => p.currentSlot);
  const nextList = perShift.filter((p) => p.nextSlot).sort((a, b) => a.secondsToNext - b.secondsToNext);
  const breakList = perShift.filter((p) => !p.currentSlot && p.isBreak);

  // Найближчий дзвінок з будь-якої зміни (початок або кінець уроку)
  let nearestBell = null;
  slots.forEach((s) => {
    if (!s.enabled) return;
    [s.startTime, s.endTime].forEach((time) => {
      const d = timeToSeconds(time) - h;
      if (d >= 0 && (nearestBell === null || d < nearestBell)) nearestBell = d;
    });
  });

  return { now, shiftIds, perShift, currentList, nextList, breakList, nearestBell };
}
