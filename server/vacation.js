// server/vacation.js
// Режим "Канікули": дзвінки за розкладом мовчать, а хвилина мовчання,
// повітряні тривоги й спец. сповіщення працюють як зазвичай.
// Налаштування лежать у state.settings: vacation_enabled ('1'/'0'),
// vacation_from, vacation_to (YYYY-MM-DD або порожньо).
// Копія логіки для вікна: src/utils/vacation.js (тримати однаковою).

function ymd(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// 'off' | 'scheduled' (увімкнено, але "з" ще не настало) | 'active'
function vacationStatus(v, now) {
  if (!v || !v.enabled) return 'off';
  const today = ymd(now);
  if (v.to && today > v.to) return 'off'; // "по" минула: канікули закінчились
  if (v.from && today < v.from) return 'scheduled';
  return 'active';
}

function readVacation(settings) {
  return {
    enabled: settings.vacation_enabled === '1',
    from: settings.vacation_from || null,
    to: settings.vacation_to || null,
  };
}

// Якщо дата "по" минула, режим вимикається сам і дати очищаються.
// Повертає true, якщо щось змінилось (тоді треба save()).
function expireVacation(settings, now) {
  if (settings.vacation_enabled === '1' && settings.vacation_to && ymd(now) > settings.vacation_to) {
    settings.vacation_enabled = '0';
    settings.vacation_from = '';
    settings.vacation_to = '';
    return true;
  }
  return false;
}

module.exports = { ymd, vacationStatus, readVacation, expireVacation };
