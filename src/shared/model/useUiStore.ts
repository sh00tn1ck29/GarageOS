import { create } from 'zustand';

import { themeStorageKey } from '@/shared/config/storage';

type Theme = 'dark' | 'light';

type UiState = {
  theme: Theme;
  sidebarCollapsed: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
};

function readTheme(): Theme {
  const fallback =
    typeof document !== 'undefined' &&
    document.documentElement.dataset.theme === 'light'
      ? 'light'
      : 'dark';

  try {
    const stored = localStorage.getItem(themeStorageKey);
    return stored === 'light' || stored === 'dark' ? stored : fallback;
  } catch {
    return fallback;
  }
}

export const useUiStore = create<UiState>((set) => ({
  theme: readTheme(),
  sidebarCollapsed: false,
  setTheme: (theme) => set({ theme }),
  toggleTheme: () =>
    set(({ theme }) => ({ theme: theme === 'dark' ? 'light' : 'dark' })),
  toggleSidebar: () =>
    set(({ sidebarCollapsed }) => ({ sidebarCollapsed: !sidebarCollapsed })),
}));
