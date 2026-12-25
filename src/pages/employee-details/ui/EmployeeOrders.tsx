import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';

import type { OrderSort, WorkOrderListItem } from '@/entities/work-order';
import {
  isActiveOrder,
  orderColumnLabels,
  orderColumns,
  sortOrders,
  WorkOrdersTable,
} from '@/entities/work-order';
import { getJson } from '@/shared/api/getJson';
import { paginate } from '@/shared/lib/paginate';
import { CompactSort } from '@/shared/ui/directory-table';
import { Pagination } from '@/shared/ui/pagination';

type Props = { id: string; completed: boolean; title: string };

const columns = orderColumns.recent.map(
  (key) => [key, orderColumnLabels[key]] as const,
);

export function EmployeeOrders({ id, completed, title }: Props) {
  const [sort, setSort] = useState<OrderSort | null>(null);
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const {
    data = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['work-orders', 'employee', id],
    queryFn: ({ signal }) =>
      getJson<WorkOrderListItem[]>(
        '/work-orders?employeeId=' + encodeURIComponent(id),
        signal,
      ),
  });
  const orders = data.filter(({ status }) =>
    completed ? status === 'completed' : isActiveOrder(status),
  );
  const { rows, pagination } = paginate(sortOrders(orders, sort), params);
  function changePage(page: number) {
    const next = new URLSearchParams(params);
    if (page === 1) next.delete('page');
    else next.set('page', String(page));
    setParams(next, { preventScrollReset: true, state });
  }
  function changeSort(next: OrderSort | null) {
    setSort(next);
    if (pagination.page !== 1) changePage(1);
  }
  return (
    <section
      className="record-panel record-profile__wide record-profile__orders"
      aria-busy={isLoading}
    >
      <h2>
        {title} {!isLoading && !isError && <span>{orders.length}</span>}
      </h2>
      {isLoading ? (
        <p className="record-message" role="status">
          Loading work orders…
        </p>
      ) : isError ? (
        <div role="alert" className="record-message">
          Unable to load work orders.
          <button
            className="record-button"
            type="button"
            onClick={() => refetch()}
          >
            Try again
          </button>
        </div>
      ) : rows.length ? (
        <>
          <div className="directory__filters">
            <CompactSort
              label="Sort work orders by"
              columns={columns}
              sort={sort?.key}
              descending={sort?.direction === 'descending'}
              onChange={(key, descending) =>
                changeSort(
                  key
                    ? {
                        key,
                        direction: descending ? 'descending' : 'ascending',
                      }
                    : null,
                )
              }
            />
          </div>
          <WorkOrdersTable
            label={title}
            variant="recent"
            orders={rows}
            sort={sort}
            onSortChange={changeSort}
          />
          <Pagination
            label="Employee order pagination"
            {...pagination}
            onPageChange={changePage}
          />
        </>
      ) : (
        <p className="record-message" role="status">
          {completed ? 'No completed repairs yet.' : 'No assigned work orders.'}
        </p>
      )}
    </section>
  );
}
