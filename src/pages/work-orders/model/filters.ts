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

function mechanicKey(order: WorkOrderListItem) {
  return (
    order.mechanicId ??
    (order.mechanic ? 'name:' + order.mechanic : 'Unassigned')
  );
}

export function mechanicFilter(
  orders: readonly WorkOrderListItem[],
  selected: string,
) {
  const mechanics = new Map<string, string>();
  for (const order of orders)
    mechanics.set(mechanicKey(order), order.mechanic ?? 'Unassigned');

  const counts = new Map<string, number>();
  for (const name of mechanics.values())
    counts.set(name, (counts.get(name) ?? 0) + 1);

  let value = selected;
  const options = Array.from(mechanics, ([key, name]) => {
    const duplicate = counts.get(name)! > 1;
    if (!duplicate && selected === name) value = key;
    const suffix = key.startsWith('name:') ? 'Not in directory' : key;
    return { value: key, label: duplicate ? name + ' · ' + suffix : name };
  }).sort((a, b) => a.label.localeCompare(b.label, 'pl-PL'));

  // Old links can refer to several mechanics by the same name.
  if (value && !mechanics.has(value))
    options.unshift({
      value,
      label: counts.has(value) ? value + ' (all matches)' : value,
    });
  return { options, value };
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
      mechanicKey(order) !== filters.mechanic &&
      order.mechanic !== filters.mechanic
    )
      return false;
    if (filters.from && order.startDate < filters.from) return false;
    if (filters.to && order.startDate > filters.to) return false;
    return (
      !search ||
      [
        order.orderNumber ?? order.id,
        order.customer,
        order.vehicle,
        order.registration,
      ].some((value) => normalize(value).includes(search))
    );
  });
}
