// Прослуховування звуку (кнопка "Програти звук"): грає один звук за раз.
let current = null;

export function previewSound(url) {
  if (!url) return;
  try {
    if (current) { current.pause(); current = null; }
    const audio = new Audio(url);
    current = audio;
    audio.play().catch((e) => console.error("[EduRing] Не вдалось відтворити тестовий звук:", e.message));
  } catch (e) {
    console.error("[EduRing] Не вдалось створити звук:", e.message);
  }
}

export function stopPreview() {
  if (current) { current.pause(); current = null; }
}
