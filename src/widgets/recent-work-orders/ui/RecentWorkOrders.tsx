import './RecentWorkOrders.scss';

import { useState } from 'react';
import { Link } from 'react-router';

import type { OrderSort, WorkOrderSummary } from '@/entities/work-order';
import { sortOrders, WorkOrdersTable } from '@/entities/work-order';
import { routePaths } from '@/shared/config/routes';
import { Icon } from '@/shared/ui/icon';

export type RecentWorkOrdersProps =
  | { status: 'empty' }
  | { status: 'loading' }
  | { status: 'error'; onRetry?: () => void }
  | { status: 'ready'; data: readonly WorkOrderSummary[] };

export function RecentWorkOrders(props: RecentWorkOrdersProps) {
  const [sort, setSort] = useState<OrderSort | null>(null);
  const orders =
    props.status === 'ready' ? sortOrders(props.data.slice(0, 5), sort) : [];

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
        <WorkOrdersTable
          variant="recent"
          orders={orders}
          sort={sort}
          onSortChange={setSort}
        />
      )}
    </section>
  );
}
