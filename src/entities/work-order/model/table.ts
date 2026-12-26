import { getWorkOrderStatus } from './statuses';
import type { WorkOrderListItem, WorkOrderSummary } from './types';

export const labels = {
  id: 'Order ID',
  customer: 'Customer',
  vehicle: 'Vehicle',
  mechanic: 'Assigned Mechanic',
  service: 'Service',
  status: 'Status',
  startDate: 'Start Date',
  deadline: 'Deadline',
  totalCost: 'Total Cost',
};

export type OrderColumn = keyof typeof labels;
export type OrderSort = {
  key: OrderColumn;
  direction: 'ascending' | 'descending';
};
export type TableOrder = WorkOrderSummary & Partial<WorkOrderListItem>;

export const columns: Record<'recent' | 'full', OrderColumn[]> = {
  recent: ['id', 'vehicle', 'customer', 'service', 'status', 'totalCost'],
  full: [
    'id',
    'customer',
    'vehicle',
    'mechanic',
    'service',
    'status',
    'startDate',
    'deadline',
    'totalCost',
  ],
};

const collator = new Intl.Collator('pl-PL', {
  numeric: true,
  sensitivity: 'base',
});

function sortValue(order: TableOrder, key: OrderColumn) {
  if (key === 'id') return order.orderNumber ?? order.id;
  return key === 'status'
    ? getWorkOrderStatus(order.status)?.label
    : order[key];
}

export function sortOrders<T extends TableOrder>(
  orders: readonly T[],
  sort: OrderSort | null,
) {
  if (!sort) return orders;
  const direction = sort.direction === 'ascending' ? 1 : -1;
  return [...orders].sort((a, b) => {
    const left = sortValue(a, sort.key);
    const right = sortValue(b, sort.key);
    if (left == null || right == null)
      return Number(left == null) - Number(right == null);
    if (typeof left === 'number' && typeof right === 'number')
      return direction * (left - right);
    return direction * collator.compare(String(left), String(right));
  });
}
