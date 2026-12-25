
export function timeToSeconds(e) {
  const [t, n] = e.split(":").map(Number);
  return t * 3600 + n * 60;
}

export function timeToMinutes(e) {
  const [t, n] = e.split(":").map(Number);
  return t * 60 + n;
}

export function nowSeconds() {
  const e = new Date();
  return e.getHours() * 3600 + e.getMinutes() * 60 + e.getSeconds();
}

export function nowMinutes() {
  const e = new Date();
  return e.getHours() * 60 + e.getMinutes();
}

export function formatCountdown(e) {
  if (e == null || e < 0) return null;
  const t = Math.floor(e / 3600),
    n = Math.floor(e % 3600 / 60),
    r = Math.floor(e % 60);
  return t > 0 ? `${t}:${String(n).padStart(2, "0")}:${String(r).padStart(2, "0")}` : `${String(n).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

