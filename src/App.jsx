import React from 'react';
import { Bell, BellOff, Calendar, Feather, Home, Info, Lock, PanelLeft, Settings as SettingsIcon, ShieldAlert, Sun, Zap } from 'lucide-react';
import { useEduringState } from './hooks/useEduringState';
import { useBellClock } from './hooks/useBellClock';
import { useAlertPolling } from './hooks/useAlertPolling';
import { authStore, refreshAuthStatus } from './auth';
import { ClockDisplay } from './components/ClockDisplay.jsx';
import { ScheduleEditor } from './components/ScheduleEditor.jsx';
import { SilenceManager } from './components/SilenceManager.jsx';
import { SpecialAlerts } from './components/SpecialAlerts.jsx';
import { AirAlerts } from './components/AirAlerts.jsx';
import { Settings } from './components/Settings.jsx';
import { UnlockDialog } from './components/UnlockDialog.jsx';
import { playWithPriority } from './utils/audioBus';
import { SidebarLock } from './components/SidebarLock.jsx';
import { VacationDialog } from './components/VacationDialog.jsx';
import { Logo } from './components/Logo.jsx';
import { UpdateBanner } from './components/UpdateBanner.jsx';
import { AboutDialog } from './components/AboutDialog.jsx';
import { useUpdate } from './hooks/useUpdate';
import { OnboardingBar } from './components/OnboardingBar';
import { fmtShort, vacationStatus } from './utils/vacation';

const BLUE = { grad: "linear-gradient(135deg,#4c8dff,#2f6ee8)", fg: "#fff", accent: "var(--blue)" };
const NAV_ITEMS = [
  { id: "home", label: "Головна", icon: Home, ...BLUE },
  { id: "schedule", label: "Розклад", icon: Calendar, ...BLUE },
  { id: "silence", label: "Хвилина мовчання", icon: Feather, grad: "linear-gradient(135deg,#9b7bff,#7a58e8)", fg: "#fff", accent: "var(--purple)" },
  { id: "alerts", label: "Повітряні тривоги", icon: ShieldAlert, grad: "linear-gradient(135deg,#f0605d,#d83f3c)", fg: "#fff", accent: "var(--red)" },
  { id: "special", label: "Спец. сповіщення", icon: Zap, grad: "linear-gradient(135deg,#f9b233,#f59e0b)", fg: "#1c1300", accent: "var(--accent)" },
  { id: "settings", label: "Налаштування", icon: SettingsIcon, ...BLUE }
];

// Фонові хвилі: три шари, кожен - окремий елемент, який повільно "пливе" і "дихає".
// Рух робить браузер на відеокарті (transform і opacity), тому навантаження мізерне.
// Шари трохи більші за вікно (inset -4%), щоб при зсуві по краях не було просвітів.
// Сам рух вмикається атрибутом [data-anim="on"] (див. index.css).
function BgWaves() {
  const v = (d, dx, dy, b) => ({ "--d": d, "--dx": dx, "--dy": dy, "--b": b });
  const common = { viewBox: "0 0 1600 1000", preserveAspectRatio: "xMidYMid slice", "aria-hidden": "true" };
  return (
    <div className="bg-waves" aria-hidden="true">
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="bgw1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--wave-a)" stopOpacity="0.30" />
            <stop offset="100%" stopColor="var(--wave-a)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="bgw2" x1="1" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="var(--wave-a)" stopOpacity="0.34" />
            <stop offset="100%" stopColor="var(--wave-a)" stopOpacity="0.02" />
          </linearGradient>
        </defs>
      </svg>
      <svg className="bgw" {...common} style={v("16s", "-96px", "30px", "8s")}>
        <path d="M1600 330 C 1380 390, 1250 600, 1230 1000 L1600 1000 Z" fill="url(#bgw2)" opacity="0.5" />
        <path d="M1600 470 C 1430 520, 1330 660, 1310 1000 L1600 1000 Z" fill="url(#bgw2)" opacity="0.7" />
        <path d="M1600 610 C 1480 650, 1420 760, 1410 1000 L1600 1000 Z" fill="url(#bgw2)" />
        <g fill="none" stroke="var(--wave-a)" strokeWidth="1.5" opacity="0.22">
          <path d="M1600 300 C 1360 360, 1220 580, 1200 1000" />
          <path d="M1600 380 C 1400 440, 1290 620, 1270 1000" />
        </g>
      </svg>
      <svg className="bgw" {...common} style={v("19s", "104px", "36px", "9s")}>
        <path d="M0 0 L700 0 C 600 110, 360 190, 0 230 Z" fill="url(#bgw1)" />
        <path d="M0 0 L430 0 C 340 80, 190 130, 0 150 Z" fill="url(#bgw1)" opacity="0.8" />
        <g fill="none" stroke="var(--wave-a)" strokeWidth="1.5" opacity="0.22">
          <path d="M-40 260 C 260 230, 500 120, 600 -40" />
          <path d="M-40 330 C 300 300, 560 170, 680 -40" />
        </g>
      </svg>
      <svg className="bgw" {...common} style={v("21s", "84px", "-44px", "11s")}>
        <path d="M0 640 C 220 600, 420 690, 520 1000 L0 1000 Z" fill="url(#bgw1)" opacity="0.45" />
      </svg>
    </div>
  );
}

// Хвилі внизу бічного меню (теж рухаються, коли анімація ввімкнена)
function SideWaves() {
  const p = { viewBox: "0 0 300 900", preserveAspectRatio: "none", "aria-hidden": "true" };
  return (
    <div className="side-waves" aria-hidden="true">
      <svg className="sw sw1" {...p}>
        <path d="M0 520 C 120 560 220 700 300 880 L300 900 L0 900 Z" fill="var(--wave-a)" style={{ fillOpacity: "var(--sw-o1)" }} />
      </svg>
      <svg className="sw sw2" {...p}>
        <path d="M0 640 C 90 690 170 780 220 900 L0 900 Z" fill="var(--wave-a)" style={{ fillOpacity: "var(--sw-o2)" }} />
      </svg>
    </div>
  );
}

function Spinner({ text }) {
  return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "var(--bg)", color: "var(--text3)" }}>{text}</div>;
}

export function App() {
  return (
    <>
      <AppShell />
      <UnlockDialog />
    </>
  );
}

function AppShell() {
  const [tab, setTab] = React.useState("home");
  const tabRef = React.useRef(tab);
  tabRef.current = tab;
  const [confirmOff, setConfirmOff] = React.useState(false);
  const [vacOpen, setVacOpen] = React.useState(false);
  const [aboutOpen, setAboutOpen] = React.useState(false);
  const upd = useUpdate();
  // Бокова панель: повністю ховається, стан запам'ятовується між запусками
  const [sideClosed, setSideClosed] = React.useState(() => {
    try { return localStorage.getItem("eduring-sidebar") === "closed"; } catch { return false; }
  });
  const toggleSide = () => {
    setSideClosed((v) => {
      const next = !v;
      try { localStorage.setItem("eduring-sidebar", next ? "closed" : "open"); } catch {}
      return next;
    });
  };
  const auth = React.useSyncExternalStore(authStore.subscribe, authStore.getSnapshot);

  const [pwFocus, setPwFocus] = React.useState(0);
  const settingsLocked = auth.hasPassword && !auth.unlocked;

  const goTo = (id) => {
    if (id === "settings" && settingsLocked) { setPwFocus((n) => n + 1); return; }
    if (id !== tabRef.current) {
      window.history.pushState({ eduringTab: tabRef.current }, "");
      setTab(id);
    }
  };

  React.useEffect(() => {
    const onPop = (ev) => { if (ev.state && typeof ev.state.eduringTab !== "undefined") setTab(ev.state.eduringTab); };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Якщо систему заблокували (вручну або за часом), "Налаштування" закриваються
  React.useEffect(() => {
    if (tab === "settings" && settingsLocked) setTab("home");
  }, [tab, settingsLocked]);

  // Головний процес Electron сам рахує час і надсилає команду "зіграй цей звук"
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.eduringDesktop) return;
    window.eduringDesktop.onPlaySound((url, priority) => {
      playWithPriority(url, priority || 1, "дзвінок");
    });
  }, []);

  // Стан пароля: перевіряємо на старті й періодично (термін розблокування спливає)
  React.useEffect(() => {
    refreshAuthStatus().catch(() => {});
    const id = setInterval(() => refreshAuthStatus().catch(() => {}), 20000);
    return () => clearInterval(id);
  }, []);

  const {
    state, loading, error,
    addSchedule, updateSchedule, deleteSchedule, addSlot, updateSlot, deleteSlot, reorderSlots,
    addSilenceMoment, updateSilenceMoment, deleteSilenceMoment,
    addSpecialAlert, updateSpecialAlert, deleteSpecialAlert,
    reload, uploadSound, deleteSound, toggleGlobal, updateWeekDay, toggleAutoSchedule, applyWeekSchedule, saveAlertSettings, saveVacation
  } = useEduringState();

  const today = new Date().getDay();
  const todayPlan = state.weekTemplate ? state.weekTemplate[today] : null;
  const activeScheduleId = state.autoSchedule && todayPlan ? (todayPlan.isWorkday ? todayPlan.scheduleId : null) : state.activeScheduleId;
  const schedule = activeScheduleId ? state.schedules[activeScheduleId] : null;
  // Зміни, які працюють сьогодні (у ручному режимі - усі)
  const allowedShifts = state.autoSchedule && todayPlan && Array.isArray(todayPlan.shifts) ? todayPlan.shifts : [1, 2, 3];
  const slots = ((schedule && schedule.slots) || []).filter((sl) => allowedShifts.includes(sl.shift || 1));

  // Канікули: дзвінки за розкладом мовчать, а хвилина мовчання й спец. сповіщення працюють
  const vacState = vacationStatus(state.vacation, new Date());
  const vacActive = vacState === "active";
  const vacation = { status: vacState, from: state.vacation ? state.vacation.from : null, to: state.vacation ? state.vacation.to : null };
  const vacTag = vacState === "active" ? (vacation.to ? `до ${fmtShort(vacation.to)}` : "увімкнено") : vacState === "scheduled" ? `з ${fmtShort(vacation.from)}` : "";

  const clock =
    useBellClock(vacActive ? [] : slots, state.silenceMoments || [], state.specialAlerts || [], state.sounds, state.globalEnabled);
  const { now } = clock;

  const silenceCount = (state.silenceMoments || []).filter((m) => m.enabled).length;
  const specialCount = (state.specialAlerts || []).filter((a) => a.enabled).length;
  const alertsOn = !!(state.alertSettings && state.alertSettings.enabled && state.alertSettings.oblastUid);
  const alertStatus = useAlertPolling(state.alertSettings, state.sounds);
  const updVisible = !!(upd.update && upd.update.visible);

  if (loading) return <Spinner text="Завантаження..." />;

  return (
    <div className={`app${sideClosed ? " side-closed" : ""}`}>
      <BgWaves />
      <button className="side-toggle side-toggle-float" onClick={toggleSide} title="Показати меню" aria-label="Показати меню" tabIndex={sideClosed ? 0 : -1}>
        <PanelLeft size={22} />
      </button>
      <aside className="sidebar">
        <SideWaves />
        <div className="side-inner">
        <div className="side-head">
          <Logo />
          <div className="side-hide" style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "1.55rem", fontWeight: 800, color: "var(--accent)", lineHeight: 1.1 }}>EduRing</div>
            <div style={{ fontSize: "0.88rem", color: "var(--text3)", marginTop: 2 }}>Шкільні дзвінки</div>
          </div>
          <button className="side-toggle" onClick={toggleSide} title="Сховати меню" aria-label="Сховати меню" tabIndex={sideClosed ? -1 : 0}><PanelLeft size={22} /></button>
        </div>

        <button
          onClick={() => (state.globalEnabled ? setConfirmOff(true) : toggleGlobal())}
          title={state.globalEnabled ? "Вимкнути систему" : "Увімкнути систему"}
          style={{
            display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "15px 16px", borderRadius: "var(--radius-sm)",
            border: "1px solid", fontSize: "1rem", fontWeight: 600, cursor: "pointer", justifyContent: "flex-start",
            background: state.globalEnabled ? "var(--green-soft)" : "var(--red-soft)",
            borderColor: state.globalEnabled ? "rgba(18,194,143,0.4)" : "rgba(240,96,93,0.4)",
            color: state.globalEnabled ? "var(--green)" : "var(--red)"
          }}
        >
          {state.globalEnabled ? <Bell size={18} /> : <BellOff size={18} />}
          <span className="nav-label">{state.globalEnabled ? "Система увімкнена" : "Система вимкнена"}</span>
        </button>

        <button
          onClick={() => setVacOpen(true)}
          title="Канікули"
          style={{
            display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "13px 16px", borderRadius: "var(--radius-sm)",
            border: "1px solid", fontSize: "0.98rem", fontWeight: 600, cursor: "pointer", justifyContent: "flex-start", marginTop: -6,
            background: vacState === "active" ? "rgba(245,158,11,0.16)" : "transparent",
            borderColor: vacState === "active" ? "rgba(245,158,11,0.5)" : vacState === "scheduled" ? "rgba(245,158,11,0.35)" : "var(--border)",
            color: vacState === "off" ? "var(--text2)" : "var(--accent)"
          }}
        >
          <Sun size={18} />
          <span className="nav-label" style={{ flex: 1, textAlign: "left" }}>Канікули</span>
          {vacTag && <span className="nav-label" style={{ fontSize: "0.78rem", fontWeight: 700 }}>{vacTag}</span>}
        </button>

        <nav style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div className="side-hide" style={{ fontSize: "0.72rem", color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.1em", padding: "4px 6px" }}>Навігація</div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            const badge = item.id === "silence" ? silenceCount : item.id === "special" ? specialCount : 0;
            const dot = item.id === "alerts" && alertsOn;
            return (
              <button
                key={item.id}
                onClick={() => goTo(item.id)}
                title={item.label}
                style={{
                  display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "17px 14px", borderRadius: "var(--radius-sm)",
                  border: "1px solid transparent", cursor: "pointer", fontSize: "1.02rem", fontWeight: 500, textAlign: "left",
                  background: active ? item.grad : "transparent",
                  color: active ? item.fg : "var(--text2)",
                  boxShadow: active ? "0 8px 22px rgba(47,110,232,0.28)" : "none"
                }}
              >
                <span style={{ width: 26, display: "flex", justifyContent: "center", flexShrink: 0 }}><Icon size={25} /></span>
                <span className="nav-label" style={{ flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.label}</span>
                {badge > 0 && <span className="nav-label" style={{ fontSize: "0.7rem", fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: active ? "rgba(255,255,255,0.28)" : item.accent, color: "#fff" }}>{badge}</span>}
                {item.id === "settings" && settingsLocked && <Lock size={16} style={{ flexShrink: 0, opacity: 0.7 }} />}
                {dot && <span style={{ width: 9, height: 9, borderRadius: "50%", background: active ? "#fff" : "var(--red)", flexShrink: 0 }} />}
              </button>
            );
          })}
        </nav>

        <div style={{ marginTop: "auto", paddingTop: 14, borderTop: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 12, alignItems: "stretch" }}>
          <button
            onClick={() => setAboutOpen(true)}
            title="Про додаток"
            style={{
              display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "13px 16px", borderRadius: "var(--radius-sm)",
              border: "1px solid", fontSize: "0.98rem", fontWeight: 600, cursor: "pointer", justifyContent: "flex-start",
              background: updVisible ? "rgba(245,158,11,0.16)" : "transparent",
              borderColor: updVisible ? "rgba(245,158,11,0.5)" : "var(--border)",
              color: updVisible ? "var(--accent)" : "var(--text2)"
            }}
          >
            <Info size={18} />
            <span className="nav-label" style={{ flex: 1, textAlign: "left" }}>Про додаток</span>
            {updVisible && <span className="nav-label" style={{ fontSize: "0.78rem", fontWeight: 700 }}>оновлення</span>}
          </button>
          <div className="side-hide" style={{ fontSize: "0.8rem", color: "var(--text3)", textAlign: "center" }}>
            {slots.length} уроків · {state.sounds.length} звуків
          </div>
          <SidebarLock focusSignal={pwFocus} />
        </div>
        </div>
      </aside>

      {aboutOpen && <AboutDialog update={upd.update} onCheck={upd.check} onSetEnabled={upd.setEnabled} onClose={() => setAboutOpen(false)} />}
      {vacOpen && <VacationDialog vacation={state.vacation} onSave={saveVacation} onClose={() => setVacOpen(false)} />}

      {confirmOff && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "var(--overlay)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => setConfirmOff(false)}>
          <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "30px", width: "min(380px, 90%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 14, boxShadow: "var(--shadow)" }} onClick={(ev) => ev.stopPropagation()}>
            <div style={{ fontSize: "2.2rem" }}>🔕</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "1.15rem", fontWeight: 700, textAlign: "center" }}>Вимкнути систему?</div>
            <div style={{ fontSize: "0.9rem", color: "var(--text2)", textAlign: "center", lineHeight: 1.55 }}>Всі дзвінки перестануть спрацьовувати.</div>
            <div style={{ display: "flex", gap: 10, width: "100%", marginTop: 4 }}>
              <button style={{ flex: 1, padding: "12px", borderRadius: "var(--radius-xs)", background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text2)", fontSize: "0.92rem", cursor: "pointer", fontWeight: 600 }} onClick={() => setConfirmOff(false)}>Скасувати</button>
              <button style={{ flex: 1, padding: "12px", borderRadius: "var(--radius-xs)", border: "none", background: "var(--red)", color: "#fff", fontSize: "0.92rem", cursor: "pointer", fontWeight: 700 }} onClick={() => { toggleGlobal(); setConfirmOff(false); }}>Вимкнути</button>
            </div>
          </div>
        </div>
      )}

      <main className="main">
        <div className={`page fade-in${tab === "home" ? " page-home" : ""}`} key={tab}>
          {error && (
            <div style={{ background: "var(--red-soft)", border: "1px solid rgba(240,96,93,0.35)", borderRadius: "var(--radius-sm)", padding: "12px 16px", fontSize: "0.9rem", color: "var(--red)" }}>{error}</div>
          )}
          <UpdateBanner update={upd.update} onPostpone={upd.postpone} onSkip={upd.skip} onInstall={upd.install} />
          <OnboardingBar ob={state.onboarding} state={state} hasPassword={auth.hasPassword} onOpenTab={goTo} onOpenVacation={() => setVacOpen(true)} onChanged={reload} />
          {tab === "home" && (
            <>
              {alertStatus.status === "active" && (
                <div style={{ display: "flex", alignItems: "center", gap: 16, background: "rgba(239,68,68,0.14)", border: "2px solid #ef4444", borderRadius: "var(--radius)", padding: "18px 22px", animation: "alert-glow 1.6s ease-in-out infinite" }}>
                  <span style={{ fontSize: "2.2rem", lineHeight: 1 }}>🚨</span>
                  <div>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: "1.35rem", fontWeight: 800, color: "#ef4444" }}>ПОВІТРЯНА ТРИВОГА</div>
                    <div style={{ fontSize: "0.9rem", color: "var(--text2)", marginTop: 2 }}>Деталі: розділ «Повітряні тривоги»</div>
                  </div>
                </div>
              )}
              <ClockDisplay clock={clock} globalEnabled={state.globalEnabled} scheduleName={schedule ? schedule.name : null} slots={slots} sounds={state.sounds} vacation={vacation} />
            </>
          )}
          {tab === "schedule" && (
            <ScheduleEditor schedules={state.schedules} sounds={state.sounds} weekTemplate={state.weekTemplate || {}} autoSchedule={state.autoSchedule}
              onUpdateSlot={updateSlot} onDeleteSlot={deleteSlot} onAddSlot={addSlot} onReorderSlots={reorderSlots} onUpdateDay={updateWeekDay}
              onToggleAutoSchedule={toggleAutoSchedule} onApplyAll={applyWeekSchedule} onAddSchedule={addSchedule} onUpdateSchedule={updateSchedule} onDeleteSchedule={deleteSchedule} />
          )}
          {tab === "silence" && <SilenceManager silenceMoments={state.silenceMoments || []} sounds={state.sounds} onAdd={addSilenceMoment} onUpdate={updateSilenceMoment} onDelete={deleteSilenceMoment} />}
          {tab === "alerts" && <AirAlerts alertSettings={state.alertSettings || {}} onSaveSettings={saveAlertSettings} sounds={state.sounds} alertStatus={alertStatus} />}
          {tab === "special" && <SpecialAlerts specialAlerts={state.specialAlerts || []} sounds={state.sounds} onAdd={addSpecialAlert} onUpdate={updateSpecialAlert} onDelete={deleteSpecialAlert} />}
          {tab === "settings" && <Settings sounds={state.sounds} onUploadSound={uploadSound} onDeleteSound={deleteSound} />}
        </div>
        <footer className="app-foot">
          <span className="flag-line" aria-hidden="true" />
          <span className="foot-name">EduRing</span>
        </footer>
      </main>
    </div>
  );
}
