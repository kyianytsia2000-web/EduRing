import React from 'react';
import { GraduationCap } from 'lucide-react';
import { api } from '../api';
import { buttonStyle } from './ui.jsx';

// Навчання при першому запуску: смужка вгорі, один крок за раз.
// Показується лише у свіжій установці (це вирішує сервер). Кроки зі звуками, уроками й паролем
// відмічаються самі, решта - кнопкою «Зроблено». Коли пройдено всі кроки, смужка зникає назавжди.
// tab: розділ меню, який відкриває кнопка «Відкрити розділ»; vac: діалог «Канікули».
export const STEPS = [
  {
    id: "sounds", title: "Завантажте звуки", tab: "settings", where: "Налаштування, панель «Звуки»",
    text: "Перетягніть у панель файли MP3 або WAV. Програма не має власних звуків, тож без цього дзвінків не буде.",
    auto: (s) => (s.sounds || []).length > 0
  },
  {
    id: "lessons", title: "Додайте уроки", tab: "schedule", where: "«Розклад»",
    text: "Оберіть тип розкладу, натисніть «Додати урок», вкажіть «Назва», «Початок», «Кінець» і звуки на початок та кінець уроку, потім «Зберегти».",
    auto: (s) => Object.values(s.schedules || {}).some((x) => (x.slots || []).length > 0)
  },
  {
    id: "listen", title: "Послухайте дзвінок", tab: "schedule", where: "«Розклад»",
    text: "Натисніть «Програти звук» біля уроку, щоб почути, як він звучить. Якщо тихо, перевірте гучність у Windows."
  },
  {
    id: "days", title: "Робочі й вихідні дні", tab: "schedule", where: "«Розклад»",
    text: "Біля кожного дня оберіть «Робочий день» або «Вихідний день» і тип розкладу. «Авто-перемикання» щодня саме бере потрібний розклад."
  },
  {
    id: "shifts", title: "Кілька змін (за потреби)", tab: "schedule", where: "«Розклад»",
    text: "Якщо школа вчиться у дві чи три зміни, скористайтеся вкладками «І зміна», «ІІ зміна», «ІІІ зміна». У кожної зміни свої уроки й звуки."
  },
  {
    id: "silence", title: "Хвилина мовчання (за потреби)", tab: "silence", where: "«Хвилина мовчання»",
    text: "Натисніть «Додати хвилину мовчання», вкажіть «Час», «Назва» і «Звук», потім «Зберегти»."
  },
  {
    id: "alerts", title: "Повітряні тривоги (за потреби)", tab: "alerts", where: "«Повітряні тривоги»",
    text: "Вставте «Особистий токен» з devs.alerts.in.ua, оберіть область, звуки тривоги та відбою, увімкніть моніторинг і натисніть «Зберегти налаштування»."
  },
  {
    id: "special", title: "Спец. сповіщення (за потреби)", tab: "special", where: "«Спец. сповіщення»",
    text: "Натисніть «Додати сповіщення», вкажіть «Час», «Назва» і «Звук». Кнопка «Застосувати зараз» запускає його негайно."
  },
  {
    id: "vacation", title: "Канікули", vac: true, where: "Кнопка «Канікули» над меню",
    text: "Одним натисканням вимикає дзвінки за розкладом, з датами чи без них. Хвилина мовчання й тривоги працюють як зазвичай."
  },
  {
    id: "password", title: "Пароль на правки (рекомендовано)", tab: "settings", where: "Налаштування, панель «Пароль на правки»",
    text: "Захищає розклад і звуки від випадкових змін. Дивитися можна й без пароля.",
    auto: (s, hasPassword) => !!hasPassword
  },
  {
    id: "system", title: "Кнопка «Система» і трей", where: "",
    text: "Кнопка «Система» над меню має бути зеленою. Якщо вона червона, натисніть на неї, щоб увімкнути. Якщо закрити вікно хрестиком, програма ховається біля годинника Windows, і дзвінки лунають далі."
  },
  {
    id: "autostart", title: "Автозапуск", where: "",
    text: "Щоб програма вмикалася разом з комп'ютером, натисніть Win + R, введіть shell:startup, Enter і покладіть у відкриту папку ярлик EduRing."
  }
];

export function OnboardingBar({ ob, state, hasPassword, onOpenTab, onOpenVacation, onChanged }) {
  const [err, setErr] = React.useState("");
  const sent = React.useRef({}); // що вже відправлено на сервер, щоб не слати двічі

  const active = !!(ob && ob.active);
  const steps = (ob && ob.steps) || {};
  const doneOf = (st) => !!steps[st.id] || !!(st.auto && st.auto(state, hasPassword));
  const current = active ? STEPS.find((st) => !doneOf(st)) : null;

  async function send(body) {
    setErr("");
    try { await api.setOnboarding(body); await onChanged(); }
    catch (e) { if (!e.silent) setErr(e.message || "Не вдалося зберегти"); }
  }

  // Крок із автоматичною ознакою, яку вже виконано: фіксуємо на сервері. Після останнього кроку смужка зникає назавжди.
  React.useEffect(() => {
    if (!active) return;
    const autoStep = STEPS.find((st) => st.auto && !steps[st.id] && st.auto(state, hasPassword));
    if (autoStep && !sent.current[autoStep.id]) {
      sent.current[autoStep.id] = true;
      send({ step: autoStep.id, status: "done" });
    } else if (!current && !sent.current.__hide) {
      sent.current.__hide = true;
      send({ hide: true });
    }
  });

  if (!active || !current) return null;
  const n = STEPS.indexOf(current) + 1;
  const open = current.vac ? onOpenVacation : current.tab ? () => onOpenTab(current.tab) : null;

  return (
    <div className="onb-banner" role="status">
      <GraduationCap size={22} style={{ flexShrink: 0 }} />
      <div className="upd-text">
        <b>Навчання, крок {n} з {STEPS.length}: {current.title}</b>
        {current.where && <span><i>Де:</i> {current.where}</span>}
        <span>{current.text}</span>
        {err && <span style={{ color: "var(--red)" }}>{err}</span>}
      </div>
      <div className="upd-btns">
        {open && <button style={buttonStyle("primary")} onClick={open}>Відкрити розділ</button>}
        {!current.auto && <button style={buttonStyle()} onClick={() => send({ step: current.id, status: "done" })}>Зроблено</button>}
        <button style={buttonStyle()} onClick={() => send({ step: current.id, status: "skipped" })}>Пропустити крок</button>
        <button style={buttonStyle()} onClick={() => send({ hide: true })}>Сховати навчання</button>
      </div>
    </div>
  );
}
