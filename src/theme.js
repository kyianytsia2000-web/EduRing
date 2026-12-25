// Тема оформлення: "dark", "light" або "system" (як у Windows).
// Зберігається в локальному сховищі вікна цього комп'ютера.
const KEY = "eduring-theme";
const query = window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;

export const THEMES = [
  { id: "dark", label: "Темна" },
  { id: "light", label: "Світла" },
  { id: "system", label: "Як у Windows" },
];

export function getTheme() {
  try {
    const v = localStorage.getItem(KEY);
    if (v === "dark" || v === "light" || v === "system") return v;
  } catch {}
  return "dark";
}

function resolve(theme) {
  if (theme === "system") return query && query.matches ? "light" : "dark";
  return theme;
}

export function applyTheme(theme = getTheme()) {
  document.documentElement.dataset.theme = resolve(theme);
}

export function setTheme(theme) {
  try { localStorage.setItem(KEY, theme); } catch {}
  applyTheme(theme);
}

export function watchSystemTheme() {
  if (!query) return;
  const handler = () => { if (getTheme() === "system") applyTheme("system"); };
  if (query.addEventListener) query.addEventListener("change", handler);
}

// Анімація фону: "on" або "off". Без вибору користувача вона вимкнена, якщо
// у Windows вимкнено анімації (системний прапорець "зменшити рух").
const ANIM_KEY = "eduring-anim";

export function getAnimation() {
  try {
    const v = localStorage.getItem(ANIM_KEY);
    if (v === "on" || v === "off") return v;
  } catch {}
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return reduce ? "off" : "on";
}

export function applyAnimation(v = getAnimation()) {
  document.documentElement.dataset.anim = v;
}

export function setAnimation(v) {
  try { localStorage.setItem(ANIM_KEY, v); } catch {}
  applyAnimation(v);
}
