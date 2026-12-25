// server/db.js
// Просте сховище у JSON-файлі — без нативних залежностей (на відміну
// від better-sqlite3, які потребують компіляції під конкретну версію
// Electron і легко ламаються при пакуванні на іншій машині/ОС). Для
// одного локального користувача й такого обсягу даних цього достатньо.
const fs = require('fs');

const EMPTY_STATE = () => ({
  sounds: [],
  schedules: [
    { id: 'normal', name: 'Звичайний', color: '#3b82f6', sortOrder: 0 },
    { id: 'short', name: 'Скорочений', color: '#f59e0b', sortOrder: 1 },
    { id: 'holiday', name: 'Святковий', color: '#10b981', sortOrder: 2 },
  ],
  slots: [],
  weekTemplate: {
    0: { scheduleId: 'normal', isWorkday: false, shifts: [1, 2, 3] }, 1: { scheduleId: 'normal', isWorkday: true, shifts: [1, 2, 3] },
    2: { scheduleId: 'normal', isWorkday: true, shifts: [1, 2, 3] }, 3: { scheduleId: 'normal', isWorkday: true, shifts: [1, 2, 3] },
    4: { scheduleId: 'normal', isWorkday: true, shifts: [1, 2, 3] }, 5: { scheduleId: 'normal', isWorkday: true, shifts: [1, 2, 3] },
    6: { scheduleId: 'normal', isWorkday: false, shifts: [1, 2, 3] },
  },
  silenceMoments: [],
  specialAlerts: [],
  settings: {},
  nextId: { sound: 1, slot: 1, silence: 1, special: 1 },
});

function initDb(jsonPath) {
  let state;
  if (fs.existsSync(jsonPath)) {
    try { state = JSON.parse(fs.readFileSync(jsonPath, 'utf8')); }
    catch { state = EMPTY_STATE(); }
  } else {
    state = EMPTY_STATE();
  }

  // Міграція до версії зі змінами: старі уроки стають І зміною,
  // у кожному дні тижня за замовчуванням працюють усі зміни.
  let migrated = false;
  (state.slots || []).forEach((sl) => { if (!sl.shift) { sl.shift = 1; migrated = true; } });
  Object.keys(state.weekTemplate || {}).forEach((d) => {
    const w = state.weekTemplate[d];
    if (w && !Array.isArray(w.shifts)) { w.shifts = [1, 2, 3]; migrated = true; }
  });

  function save() {
    fs.writeFileSync(jsonPath, JSON.stringify(state, null, 2), 'utf8');
  }
  function nextId(kind) {
    const id = state.nextId[kind]++;
    save();
    return id;
  }

  if (migrated) save();

  return { state, save, nextId };
}

module.exports = { initDb };
