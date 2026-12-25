// Єдиний "динамік" вікна. Пріоритети: 1 - дзвінок, 2 - хвилина мовчання
// і спец. сповіщення, 3 - повітряна тривога (і відбій).
// Новий звук з пріоритетом не нижчим за той, що грає, обриває його.
// Новий звук з нижчим пріоритетом, поки грає вищий, не лунає взагалі.
let current = null;

function isPlaying(c) {
  return c && !c.audio.ended && !c.audio.paused;
}

export function playWithPriority(url, priority = 1, label = "звук") {
  if (isPlaying(current)) {
    if (priority < current.priority) return false;
    try { current.audio.pause(); } catch {}
  }
  try {
    const audio = new Audio(url);
    const entry = { audio, priority };
    current = entry;
    audio.addEventListener("ended", () => { if (current === entry) current = null; });
    audio.play().catch((err) => {
      if (current === entry) current = null;
      console.error(`[EduRing] Не вдалось відтворити ${label}:`, err.message);
    });
    return true;
  } catch (err) {
    console.error(`[EduRing] Не вдалось створити ${label}:`, err.message);
    return false;
  }
}
