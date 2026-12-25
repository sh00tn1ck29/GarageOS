import './styles/index.scss';

import { useLayoutEffect } from 'react';
import { RouterProvider } from 'react-router';

import { themeStorageKey } from '@/shared/config/storage';
import { useUiStore } from '@/shared/model/useUiStore';

import { QueryProvider } from './providers/query';
import { router } from './providers/router';

export function App() {
  const theme = useUiStore((state) => state.theme);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(themeStorageKey, theme);
    } catch {
      return;
    }
  }, [theme]);

  return (
    <QueryProvider>
      <RouterProvider router={router} />
    </QueryProvider>
  );
}
