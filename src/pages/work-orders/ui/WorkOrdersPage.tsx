import './WorkOrdersPage.scss';

import { useState } from 'react';
import { useSearchParams } from 'react-router';

import type { OrderSort, WorkOrderAction } from '@/entities/work-order';
import { WorkOrdersTable } from '@/entities/work-order';
import { NewWorkOrderButton } from '@/features/create-work-order';
import { ManageWorkOrderDialog } from '@/features/manage-work-order';
import { mocksEnabled } from '@/shared/config/api';
import { Pagination } from '@/shared/ui/pagination';

import { useWorkOrders } from '../api/useWorkOrders';
import type { OrderFilter } from '../model/filters';
import { filterKeys, filterWorkOrders, readFilters } from '../model/filters';
import { getOrderPage } from '../model/pagination';
import { OrderFilters } from './OrderFilters';

export function WorkOrdersPage() {
  const [params, setParams] = useSearchParams();
  const { data = [], isLoading, isError, refetch } = useWorkOrders();
  const [selection, setSelection] = useState<{
    id: string;
    action: WorkOrderAction;
  } | null>(null);
  const selectedOrder =
    selection && data.find((order) => order.id === selection.id);
  const filters = readFilters(params);
  const invalidRange = filters.from && filters.to && filters.from > filters.to;
  const orders = filterWorkOrders(data, filters);
  const { rows, sort, pagination } = getOrderPage(orders, params);
  const mechanics = Array.from(
    new Set(data.map((order) => order.mechanic ?? 'Unassigned')),
  ).sort((a, b) => a.localeCompare(b, 'pl-PL'));

  function resetPage(next: URLSearchParams) {
    next.delete('page');
    setParams(next, { replace: true, preventScrollReset: true });
  }

  function changePage(page: number) {
    const next = new URLSearchParams(params);
    if (page === 1) next.delete('page');
    else next.set('page', String(page));
    setParams(next, { preventScrollReset: true });
  }

  function changeSort({ key, direction }: OrderSort) {
    const next = new URLSearchParams(params);
    next.set('sort', key);
    next.set('direction', direction === 'ascending' ? 'asc' : 'desc');
    resetPage(next);
  }

  function changeFilter(key: OrderFilter, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    resetPage(next);
  }

  function clearFilters() {
    const next = new URLSearchParams(params);
    for (const key of filterKeys) next.delete(key);
    resetPage(next);
  }

  return (
    <div className="work-orders-page">
      <div className="work-orders-page__heading">
        <div>
          <h1>Work Orders</h1>
          <p>Review and update service jobs across your shop.</p>
        </div>
        <NewWorkOrderButton />
      </div>
      <section
        className="work-orders-page__panel"
        aria-label="All work orders"
        aria-busy={isLoading}
      >
        <div className="work-orders-page__toolbar">
          <h2>
            All Work Orders
            {!isLoading && !isError && (
              <span className="work-orders-page__count" aria-live="polite">
                {orders.length}
              </span>
            )}
            {mocksEnabled && (
              <span className="work-orders-page__mock">Mock data</span>
            )}
          </h2>
          <button type="button" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>
        <OrderFilters
          filters={filters}
          mechanics={mechanics}
          onChange={changeFilter}
        />
        {isLoading ? (
          <p className="work-orders-page__message" role="status">
            Loading work orders…
          </p>
        ) : isError ? (
          <div className="work-orders-page__message" role="alert">
            Unable to load work orders.
            <button type="button" onClick={() => refetch()}>
              Try again
            </button>
          </div>
        ) : invalidRange ? (
          <p className="work-orders-page__message" role="alert">
            The end date must be on or after the start date.
          </p>
        ) : orders.length ? (
          <>
            <WorkOrdersTable
              variant="full"
              orders={rows}
              sort={sort}
              onSortChange={changeSort}
              onAction={(id, action) => setSelection({ id, action })}
            />
            <Pagination
              label="Work order pagination"
              {...pagination}
              onPageChange={changePage}
            />
          </>
        ) : (
          <p className="work-orders-page__message" role="status">
            {data.length
              ? 'No work orders match these filters.'
              : 'No work orders yet.'}
          </p>
        )}
      </section>
      {selection && selectedOrder && (
        <ManageWorkOrderDialog
          order={selectedOrder}
          action={selection.action}
          onClose={() => setSelection(null)}
        />
      )}
    </div>
  );
}
