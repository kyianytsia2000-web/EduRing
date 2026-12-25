import React from 'react';
import { api } from '../api';

const INITIAL_STATE = {
  schedules: {},
  weekTemplate: {},
  silenceMoments: [],
  specialAlerts: [],
  sounds: [],
  globalEnabled: !0,
  vacation: { enabled: !1, from: null, to: null },
  autoSchedule: !0,
  activeScheduleId: null,
  alertSettings: {
    enabled: !1,
    oblastUid: null,
    raionUid: null,
    soundId: null
  }
};

export function useEduringState() {
  const [e, t] = React.useState(INITIAL_STATE),
    [n, r] = React.useState(!0),
    [l, i] = React.useState(""),
    o = React.useCallback(async () => {
      try {
        t(await api.getState());
      } catch (s) {
        i(s.message);
      } finally {
        r(!1);
      }
    }, []);
  React.useEffect(() => {
    o();
  }, [o]);
  function u(s) {
    return async (...c) => {
      try {
        const h = await s(...c);
        return await o(), h;
      } catch (h) {
        throw h.silent || i(h.message), h;
      }
    };
  }
  return {
    state: e,
    loading: n,
    error: l,
    reload: o,
    addSchedule: u(api.addSchedule),
    updateSchedule: u(api.updateSchedule),
    deleteSchedule: u(api.deleteSchedule),
    addSlot: u(api.addSlot),
    updateSlot: u(api.updateSlot),
    deleteSlot: u(api.deleteSlot),
    reorderSlots: u(api.reorderSlots),
    updateWeekDay: u(api.updateWeekDay),
    applyWeekSchedule: u(api.applyWeekSchedule),
    addSilenceMoment: u(api.addSilenceMoment),
    updateSilenceMoment: u(api.updateSilenceMoment),
    deleteSilenceMoment: u(api.deleteSilenceMoment),
    addSpecialAlert: u(api.addSpecialAlert),
    updateSpecialAlert: u(api.updateSpecialAlert),
    deleteSpecialAlert: u(api.deleteSpecialAlert),
    uploadSound: u(api.uploadSound),
    deleteSound: u(api.deleteSound),
    toggleGlobal: u(() => api.saveSettings({
      globalEnabled: !e.globalEnabled
    })),
    toggleAutoSchedule: u(() => api.saveSettings({
      autoSchedule: !e.autoSchedule
    })),
    saveVacation: u(api.saveVacation),
    saveAlertSettings: u(api.saveAlertSettings)
  };
}

