import './RecentWorkOrders.scss';

import { useState } from 'react';
import { Link } from 'react-router';

import type { WorkOrderSummary } from '@/entities/work-order';
import { routePaths } from '@/shared/config/routes';
import { Icon } from '@/shared/ui/icon';

import type { OrderSort } from '../model/table';
import { columns, getRecentOrders } from '../model/table';
import { OrderRow } from './OrderRow';

export type RecentWorkOrdersProps =
  | { status: 'empty' }
  | { status: 'loading' }
  | { status: 'error'; onRetry?: () => void }
  | { status: 'ready'; data: readonly WorkOrderSummary[] };

export function RecentWorkOrders(props: RecentWorkOrdersProps) {
  const [sort, setSort] = useState<OrderSort | null>(null);
  const orders =
    props.status === 'ready' ? getRecentOrders(props.data, sort) : [];

  function toggleSort(key: OrderSort['key']) {
    setSort((current) => ({
      key,
      direction:
        current?.key === key && current.direction === 'ascending'
          ? 'descending'
          : 'ascending',
    }));
  }

  return (
    <section
      className="recent-orders"
      aria-label="Recent work orders"
      aria-busy={props.status === 'loading'}
    >
      <div className="recent-orders__header">
        <div>
          <h2>Recent Work Orders</h2>
          <p>The latest jobs and service activity.</p>
        </div>
        <Link className="recent-orders__all" to={routePaths.workOrders}>
          View All Orders <Icon name="arrowRight" />
        </Link>
      </div>
      {props.status === 'loading' && (
        <p className="recent-orders__message" role="status">
          Loading recent work orders…
        </p>
      )}
      {props.status === 'error' && (
        <div className="recent-orders__message" role="alert">
          Unable to load recent work orders.
          {props.onRetry && (
            <button
              type="button"
              className="recent-orders__retry"
              onClick={props.onRetry}
            >
              Try again
            </button>
          )}
        </div>
      )}
      {(props.status === 'empty' ||
        (props.status === 'ready' && !orders.length)) && (
        <p className="recent-orders__message" role="status">
          No recent work orders.
        </p>
      )}
      {orders.length > 0 && (
        <div
          className="recent-orders__scroll"
          role="region"
          aria-label="Work orders table"
          tabIndex={0}
        >
          <table
            className="recent-orders__table"
            aria-label="Recent work orders"
          >
            <thead>
              <tr>
                {columns.map(({ key, label }) => {
                  const direction =
                    sort?.key === key ? sort.direction : undefined;
                  return (
                    <th key={key} scope="col" aria-sort={direction}>
                      <button type="button" onClick={() => toggleSort(key)}>
                        {label}
                        <Icon
                          name={
                            direction === 'ascending'
                              ? 'sortUp'
                              : direction === 'descending'
                                ? 'sortDown'
                                : 'sort'
                          }
                        />
                      </button>
                    </th>
                  );
                })}
                <th scope="col" className="recent-orders__actions">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <OrderRow key={order.id} order={order} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
