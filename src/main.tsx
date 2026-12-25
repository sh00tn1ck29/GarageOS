import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from '@/app';
import { mocksEnabled } from '@/shared/config/api';

const root = document.getElementById('root');
if (!root) throw new Error('Root element was not found.');

if (import.meta.env.DEV && mocksEnabled) {
  const { worker } = await import('@/app/mocks/browser');
  await worker.start({ onUnhandledFrame: 'bypass' });
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
