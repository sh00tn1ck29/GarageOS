import { setupWorker } from 'msw/browser';

import { dashboardHandlers } from './dashboard';
import { workOrderHandlers } from './workOrders';

export const worker = setupWorker(...dashboardHandlers, ...workOrderHandlers);
