import { setupWorker } from 'msw/browser';

import { dashboardHandlers } from './dashboard';

export const worker = setupWorker(...dashboardHandlers);
