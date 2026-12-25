import { setupWorker } from 'msw/browser';

import { customerHandlers } from './customers';
import { dashboardHandlers } from './dashboard';
import { employeeHandlers } from './employees';
import { vehicleHandlers } from './vehicles';
import { workOrderHandlers } from './workOrders';

export const worker = setupWorker(
  ...dashboardHandlers,
  ...workOrderHandlers,
  ...vehicleHandlers,
  ...customerHandlers,
  ...employeeHandlers,
);
