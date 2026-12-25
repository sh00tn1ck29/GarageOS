import type { OrderSort, WorkOrderListItem } from '@/entities/work-order';
import { orderColumns, sortOrders } from '@/entities/work-order';
import { paginate } from '@/shared/lib/paginate';

export function getOrderPage(
  orders: readonly WorkOrderListItem[],
  params: URLSearchParams,
) {
  const sortBy = params.get('sort');
  const key = orderColumns.full.find((column) => column === sortBy);
  const sort: OrderSort | null = key
    ? {
        key,
        direction:
          params.get('direction') === 'desc' ? 'descending' : 'ascending',
      }
    : null;
  return { ...paginate(sortOrders(orders, sort), params), sort };
}
