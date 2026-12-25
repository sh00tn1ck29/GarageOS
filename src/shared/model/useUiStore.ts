import { create } from 'zustand';

type Theme = 'dark' | 'light';

type UiState = {
  theme: Theme;
  sidebarCollapsed: boolean;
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
    const stored = localStorage.getItem('garageos.theme');
    return stored === 'light' || stored === 'dark' ? stored : fallback;
  } catch {
    return fallback;
  }
}

export const useUiStore = create<UiState>((set) => ({
  theme: readTheme(),
  sidebarCollapsed: false,
  toggleTheme: () =>
    set(({ theme }) => ({ theme: theme === 'dark' ? 'light' : 'dark' })),
  toggleSidebar: () =>
    set(({ sidebarCollapsed }) => ({ sidebarCollapsed: !sidebarCollapsed })),
}));
