import { create } from 'zustand';

interface User {
  id: string;
  username: string;
  displayName: string;
  role: string;
}

interface LeadData {
  name: string;
  phone: string;
  source: string;
  category: string;
  job: string;
}

interface CallData {
  score: number;
  scoreLabel: string;
  fit: string;
  need: string;
  budget: string;
  timeline: string;
  callDuration: number;
  outcome: string;
  objection: string;
  promise: string;
  personal: string;
  followUpDate: string;
  waMessage: string;
}

type ScreenType = 'login' | 'lead' | 'call' | 'outcome' | 'history' | 'admin';

interface AppState {
  // Auth
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  logout: () => void;

  // Current screen
  currentScreen: ScreenType;
  setCurrentScreen: (screen: ScreenType) => void;

  // Computed
  isAdmin: () => boolean;

  // Lead data
  lead: LeadData;
  setLeadField: (field: keyof LeadData, value: string) => void;

  // Existing lead ID (for re-calling existing clients)
  existingLeadId: string | null;
  setExistingLeadId: (id: string | null) => void;

  // Call data
  call: CallData;
  setCallField: (field: keyof CallData, value: string | number) => void;

  // Timer
  timerSeconds: number;
  setTimerSeconds: (seconds: number) => void;

  // Active tab on outcome screen
  outcomeTab: string;
  setOutcomeTab: (tab: string) => void;

  // Notifications
  notificationCount: number;
  setNotificationCount: (count: number) => void;

  // Trigger notification refresh (incremented to trigger re-fetch)
  notificationRefreshKey: number;
  triggerNotificationRefresh: () => void;

  // Previous screen (for back navigation from admin)
  previousScreen: ScreenType | null;
  setPreviousScreen: (screen: ScreenType | null) => void;

  // Reset
  resetAll: () => void;
}

const initialLead: LeadData = {
  name: '',
  phone: '',
  source: '',
  category: '',
  job: '',
};

const initialCall: CallData = {
  score: 0,
  scoreLabel: '',
  fit: '',
  need: '',
  budget: '',
  timeline: '',
  callDuration: 0,
  outcome: '',
  objection: '',
  promise: '',
  personal: '',
  followUpDate: '',
  waMessage: '',
};

export const useAppStore = create<AppState>((set, get) => ({
  // Auth
  currentUser: null,
  setCurrentUser: (user) => set({ currentUser: user }),
  logout: () => set({ currentUser: null, currentScreen: 'login', notificationCount: 0 }),

  // Screen
  currentScreen: 'login',
  setCurrentScreen: (screen) => {
    const current = get().currentScreen;
    if (screen === 'admin' && current !== 'admin') {
      set({ previousScreen: current, currentScreen: screen });
    } else {
      set({ currentScreen: screen });
    }
  },

  // Computed
  isAdmin: () => get().currentUser?.role === 'admin',

  // Lead
  lead: { ...initialLead },
  setLeadField: (field, value) =>
    set((state) => ({
      lead: { ...state.lead, [field]: value },
    })),

  // Existing lead ID
  existingLeadId: null,
  setExistingLeadId: (id) => set({ existingLeadId: id }),

  // Call
  call: { ...initialCall },
  setCallField: (field, value) =>
    set((state) => ({
      call: { ...state.call, [field]: value },
    })),

  // Timer
  timerSeconds: 0,
  setTimerSeconds: (seconds) => set({ timerSeconds: seconds }),

  // Outcome tab
  outcomeTab: 'outcome',
  setOutcomeTab: (tab) => set({ outcomeTab: tab }),

  // Notifications
  notificationCount: 0,
  setNotificationCount: (count) => set({ notificationCount: count }),

  // Notification refresh key
  notificationRefreshKey: 0,
  triggerNotificationRefresh: () =>
    set((state) => ({ notificationRefreshKey: state.notificationRefreshKey + 1 })),

  // Previous screen
  previousScreen: null,
  setPreviousScreen: (screen) => set({ previousScreen: screen }),

  // Reset
  resetAll: () =>
    set({
      lead: { ...initialLead },
      call: { ...initialCall },
      timerSeconds: 0,
      existingLeadId: null,
      currentScreen: 'lead',
      outcomeTab: 'outcome',
    }),
}));
