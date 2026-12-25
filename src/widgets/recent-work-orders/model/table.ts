import type { WorkOrderSummary } from '@/entities/work-order';
import { getWorkOrderStatus } from '@/entities/work-order';

export const columns = [
  { key: 'id', label: 'Order ID' },
  { key: 'vehicle', label: 'Vehicle' },
  { key: 'customer', label: 'Customer' },
  { key: 'service', label: 'Service' },
  { key: 'status', label: 'Status' },
  { key: 'totalCost', label: 'Total Cost' },
] as const;

type Column = (typeof columns)[number]['key'];
export type OrderSort = { key: Column; direction: 'ascending' | 'descending' };

const collator = new Intl.Collator('pl-PL', {
  numeric: true,
  sensitivity: 'base',
});

function sortValue(order: WorkOrderSummary, key: Column) {
  return key === 'status'
    ? (getWorkOrderStatus(order.status)?.label ?? '')
    : order[key];
}

export function getRecentOrders(
  data: readonly WorkOrderSummary[],
  sort: OrderSort | null,
) {
  const recent = data.slice(0, 5);
  if (!sort) return recent;

  const direction = sort.direction === 'ascending' ? 1 : -1;
  return recent.sort((left, right) => {
    if (sort.key === 'totalCost')
      return direction * (left.totalCost - right.totalCost);
    return (
      direction *
      collator.compare(
        String(sortValue(left, sort.key)),
        String(sortValue(right, sort.key)),
      )
    );
  });
}
