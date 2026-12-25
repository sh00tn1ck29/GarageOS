import type { WorkOrderStatusKey } from './statuses';

export type WorkOrderSummary = {
  id: string;
  vehicle: string;
  customer: string;
  service: string;
  status: WorkOrderStatusKey;
  totalCost: number;
};
