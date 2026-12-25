// Режим "Канікули" у вікні. Копія логіки з server/vacation.js (тримати однаковою).
export function ymd(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// 'off' | 'scheduled' (увімкнено, але дата "з" ще не настала) | 'active'
export function vacationStatus(v, now) {
  if (!v || !v.enabled) return "off";
  const today = ymd(now);
  if (v.to && today > v.to) return "off";
  if (v.from && today < v.from) return "scheduled";
  return "active";
}

// 2027-01-12 -> 12.01.2027
export function fmtDate(s) {
  if (!s) return "";
  const [y, m, d] = String(s).split("-");
  return `${d}.${m}.${y}`;
}
// 2027-01-12 -> 12.01
export function fmtShort(s) {
  if (!s) return "";
  const [, m, d] = String(s).split("-");
  return `${d}.${m}`;
}
