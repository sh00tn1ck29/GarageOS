import type { WorkOrderSummary } from '@/entities/work-order';

export const recentWorkOrders: WorkOrderSummary[] = [
  {
    id: 'WO-1050',
    vehicle: 'Honda Civic',
    customer: 'Jakub Kowalski',
    service: 'Engine diagnostics',
    status: 'inProgress',
    totalCost: 220,
  },
  {
    id: 'WO-1049',
    vehicle: 'Volkswagen Passat',
    customer: 'Maria Jankowska',
    service: 'Brake replacement',
    status: 'completed',
    totalCost: 968,
  },
  {
    id: 'WO-1048',
    vehicle: 'BMW 320i',
    customer: 'Bartosz Nowicki',
    service: 'Oil replacement',
    status: 'scheduled',
    totalCost: 823,
  },
  {
    id: 'WO-1047',
    vehicle: 'Audi Q3',
    customer: 'Hanna Dąbrowska',
    service: 'Clutch replacement',
    status: 'awaitingParts',
    totalCost: 450,
  },
  {
    id: 'WO-1046',
    vehicle: 'Lexus NX 300h',
    customer: 'Hanna Dąbrowska',
    service: 'Wheel alignment',
    status: 'pending',
    totalCost: 961,
  },
];
