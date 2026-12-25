import './WorkOrderStatus.scss';

import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router';

import { routePaths } from '@/shared/config/routes';

import type {
  WorkOrderStatusCounts,
  WorkOrderStatusProps,
} from '../model/statuses';
import { getStatusItems } from '../model/statuses';

const StatusRing = lazy(() => import('./StatusRing'));

export function WorkOrderStatus(props: WorkOrderStatusProps) {
  const [highlighted, setHighlighted] = useState<
    keyof WorkOrderStatusCounts | null
  >(null);
  const items = props.status === 'ready' ? getStatusItems(props.data) : [];
  const total = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <section
      className="work-order-status"
      aria-label="Work order status"
      aria-busy={props.status === 'loading'}
    >
      <h2 className="work-order-status__title">Work Order Status</h2>
      <p className="work-order-status__subtitle">
        Published orders started in this period.
      </p>
      <div className="work-order-status__body">
        {props.status === 'loading' && (
          <p role="status">Loading order statuses…</p>
        )}
        {props.status === 'error' && (
          <div role="alert">
            <p>Unable to load order statuses.</p>
            {props.onRetry && (
              <button
                type="button"
                className="work-order-status__retry"
                onClick={props.onRetry}
              >
                Try again
              </button>
            )}
          </div>
        )}
        {(props.status === 'empty' || (props.status === 'ready' && !total)) && (
          <p role="status">No work orders for this period.</p>
        )}
        {total > 0 && (
          <>
            <div className="work-order-status__ring">
              <div aria-hidden="true">
                <Suspense fallback={null}>
                  <StatusRing
                    items={items.map((item) => ({
                      ...item,
                      fill:
                        highlighted && highlighted !== item.key
                          ? 'var(--color-border)'
                          : item.fill,
                    }))}
                  />
                </Suspense>
              </div>
              <div className="work-order-status__total">
                <strong>{total}</strong>
                Total Orders
              </div>
            </div>
            <ul className="work-order-status__legend">
              {items.map(({ key, label, fill, count }) => (
                <li key={key}>
                  <Link
                    className="work-order-status__link"
                    to={{
                      pathname: routePaths.workOrders,
                      search: new URLSearchParams({
                        status: label,
                        ...props.range,
                      }).toString(),
                    }}
                    onMouseEnter={() => setHighlighted(key)}
                    onMouseLeave={() => setHighlighted(null)}
                    onFocus={() => setHighlighted(key)}
                    onBlur={() => setHighlighted(null)}
                  >
                    <span
                      className="work-order-status__dot"
                      style={{ backgroundColor: fill }}
                    />
                    {label}
                    <strong>{count}</strong>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
