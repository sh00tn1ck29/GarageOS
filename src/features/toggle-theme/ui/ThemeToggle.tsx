import './ThemeToggle.scss';

import { useEffect, useState } from 'react';

import { Icon } from '@/shared/ui/icon';

type Theme = 'dark' | 'light';

function readTheme(): Theme {
  const defaultTheme =
    document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  try {
    const stored = localStorage.getItem('garageos.theme');
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    return defaultTheme;
  }
  return defaultTheme;
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(readTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('garageos.theme', theme);
    } catch {
      return;
    }
  }, [theme]);

  const label = `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`;

  return (
    <button
      className="theme-toggle"
      type="button"
      title={label}
      aria-label={label}
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
    >
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
    </button>
  );
}
