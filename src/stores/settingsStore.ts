import { create } from 'zustand';

const DISPLAY_NAME_KEY = 'shikaku_display_name';

interface SettingsState {
  displayName: string;
  setDisplayName: (name: string) => void;
}

export const useSettingsStore = create<SettingsState>()((set) => ({
  displayName: localStorage.getItem(DISPLAY_NAME_KEY) || 'Anonymous',

  setDisplayName: (name: string) => {
    const trimmed = name.trim() || 'Anonymous';
    localStorage.setItem(DISPLAY_NAME_KEY, trimmed);
    set({ displayName: trimmed });
  },
}));
