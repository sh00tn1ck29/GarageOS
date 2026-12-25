import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import type { OrderSort, WorkOrderListItem } from '@/entities/work-order';
import { sortOrders, WorkOrdersTable } from '@/entities/work-order';
import { getJson } from '@/shared/api/getJson';

export function CustomerHistory({ id }: { id: string }) {
  const [sort, setSort] = useState<OrderSort | null>(null);
  const {
    data = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['customers', 'orders', id],
    queryFn: ({ signal }) =>
      getJson<WorkOrderListItem[]>(
        '/work-orders?customerId=' + encodeURIComponent(id),
        signal,
      ),
  });
  return (
    <section
      className="record-panel record-profile__wide record-profile__orders"
      aria-busy={isLoading}
    >
      <h2>
        Service History <span>{data.length}</span>
      </h2>
      {isLoading ? (
        <p className="record-message" role="status">
          Loading service history…
        </p>
      ) : isError ? (
        <div role="alert" className="record-message">
          Unable to load service history.
          <button
            className="record-button"
            type="button"
            onClick={() => refetch()}
          >
            Try again
          </button>
        </div>
      ) : data.length ? (
        <WorkOrdersTable
          variant="recent"
          orders={sortOrders(data, sort)}
          sort={sort}
          onSortChange={setSort}
        />
      ) : (
        <p className="record-message" role="status">
          No service history yet.
        </p>
      )}
    </section>
  );
}
