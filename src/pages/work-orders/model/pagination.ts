import type { OrderSort, WorkOrderListItem } from '@/entities/work-order';
import { orderColumns, sortOrders } from '@/entities/work-order';

const pageSize = 10;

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
  const total = orders.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const requested = Number(params.get('page'));
  const page =
    Number.isSafeInteger(requested) && requested > 0
      ? Math.min(requested, pageCount)
      : 1;
  const offset = (page - 1) * pageSize;
  const end = Math.min(offset + pageSize, total);

  return {
    rows: sortOrders(orders, sort).slice(offset, end),
    sort,
    pagination: { page, pageCount, start: total ? offset + 1 : 0, end, total },
  };
}
