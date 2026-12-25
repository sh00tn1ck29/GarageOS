import type { WorkOrderListItem } from '@/entities/work-order';
import { workOrderStatuses } from '@/entities/work-order';

export const filterKeys = ['q', 'status', 'mechanic', 'from', 'to'] as const;
export type OrderFilter = (typeof filterKeys)[number];
export type OrderFilters = Record<OrderFilter, string>;

export function readFilters(params: URLSearchParams): OrderFilters {
  return {
    q: params.get('q') ?? '',
    status: params.get('status') ?? '',
    mechanic: params.get('mechanic') ?? '',
    from: params.get('from') ?? '',
    to: params.get('to') ?? '',
  };
}

function normalize(value: string) {
  return value.toLocaleLowerCase('pl-PL').replace(/[\s#-]/g, '');
}

export function filterWorkOrders(
  orders: readonly WorkOrderListItem[],
  filters: OrderFilters,
) {
  const search = normalize(filters.q);
  const status = workOrderStatuses.find(
    (item) => item.label === filters.status,
  );
  return orders.filter((order) => {
    if (status && order.status !== status.key) return false;
    if (
      filters.mechanic &&
      (order.mechanic ?? 'Unassigned') !== filters.mechanic
    )
      return false;
    if (filters.from && order.startDate < filters.from) return false;
    if (filters.to && order.startDate > filters.to) return false;
    return (
      !search ||
      [order.id, order.customer, order.vehicle, order.registration].some(
        (value) => normalize(value).includes(search),
      )
    );
  });
}
