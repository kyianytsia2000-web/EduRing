// server/bells.js
// Чиста логіка дзвінків: які звуки треба зіграти ЗАРАЗ. Окремий файл,
// щоб її можна було перевірити тестом без Electron.
//
// Правила:
//  - уроки кожної зміни дзвенять незалежно, зміни можуть перетинатися;
//  - якщо дзвінки різних змін збігаються за часом, грає один (перший);
//  - хвилина мовчання (вікно 90 с) і спец. сповіщення (вікно 60 с) мають
//    пріоритет над дзвінками: дзвінки, що припадають на їхнє вікно,
//    пропускаються назавжди (потім не програються);
//  - у режимі "Канікули" дзвінки за розкладом мовчать, а хвилина мовчання
//    і спец. сповіщення працюють як зазвичай (тривоги йдуть окремо).
const { vacationStatus, readVacation } = require('./vacation');
const SILENCE_WINDOW_S = 90;
const SPECIAL_WINDOW_S = 60;
const PRIORITY = { bell: 1, announce: 2, alert: 3 };

function t2s(t) { const [h, m] = String(t).split(':').map(Number); return h * 3600 + m * 60; }

// Які уроки діють сьогодні: активний розклад + зміни, дозволені в цей день.
function activeSlots(state, now) {
  const todayDow = now.getDay();
  const todayPlan = state.weekTemplate ? state.weekTemplate[todayDow] : null;
  const autoSchedule = state.settings.auto_schedule === '1';
  const activeSchId = (autoSchedule && todayPlan)
    ? (todayPlan.isWorkday ? todayPlan.scheduleId : null)
    : (state.settings.active_schedule_id || null);
  if (!activeSchId) return [];
  const allowed = (autoSchedule && todayPlan && Array.isArray(todayPlan.shifts)) ? todayPlan.shifts : [1, 2, 3];
  return state.slots
    .filter((sl) => sl.scheduleId === activeSchId && allowed.includes(sl.shift || 1))
    .sort((a, b) => (a.shift || 1) - (b.shift || 1) || a.sortOrder - b.sortOrder);
}

function blockedByPriority(state, tSec) {
  const inWin = (time, win) => { const s = t2s(time); return tSec >= s && tSec <= s + win; };
  return (state.silenceMoments || []).some((m) => m.enabled && inWin(m.time, SILENCE_WINDOW_S))
    || (state.specialAlerts || []).some((a) => a.enabled && inWin(a.time, SPECIAL_WINDOW_S));
}

// Повертає масив { soundId, priority, why } для звуків, які настав час зіграти.
// fired - Set уже спрацьованих ключів за сьогодні (змінюється тут).
function collectDue(state, now, fired) {
  if (state.settings.global_enabled !== '1') return [];
  const cs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const out = [];

  const onVacation = vacationStatus(readVacation(state.settings), now) === 'active';

  (onVacation ? [] : activeSlots(state, now)).forEach((sl) => {
    if (!sl.enabled) return;
    [['start', sl.startTime, sl.startSound], ['end', sl.endTime, sl.endSound]].forEach(([kind, time, flag]) => {
      if (flag === false) return;
      const t = t2s(time);
      if (Math.abs(cs - t) > 1) return;
      const key = `b_${t}`; // один дзвінок на один момент часу
      if (fired.has(key)) return;
      fired.add(key);
      if (blockedByPriority(state, t)) { out.push({ soundId: null, priority: PRIORITY.bell, why: `skipped:${sl.label}:${kind}` }); return; }
      out.push({ soundId: sl.soundId, priority: PRIORITY.bell, why: `bell:${sl.label}:${kind}:shift${sl.shift || 1}` });
    });
  });

  (state.silenceMoments || []).forEach((m) => {
    if (!m.enabled) return;
    const k = `sm_${m.id}`;
    if (Math.abs(cs - t2s(m.time)) <= 1 && !fired.has(k)) { fired.add(k); out.push({ soundId: m.soundId, priority: PRIORITY.announce, why: `silence:${m.label}` }); }
  });
  (state.specialAlerts || []).forEach((a) => {
    if (!a.enabled) return;
    const k = `sa_${a.id}`;
    if (Math.abs(cs - t2s(a.time)) <= 1 && !fired.has(k)) { fired.add(k); out.push({ soundId: a.soundId, priority: PRIORITY.announce, why: `special:${a.label}` }); }
  });
  return out;
}

module.exports = { collectDue, activeSlots, blockedByPriority, PRIORITY, SILENCE_WINDOW_S, SPECIAL_WINDOW_S, t2s };
