import { useState } from 'react';
import { generatePath, Link } from 'react-router';

import type { OrderSort, WorkOrderListItem } from '@/entities/work-order';
import {
  formatMoney,
  formatOrderDate,
  sortOrders,
  WorkOrdersTable,
} from '@/entities/work-order';
import { routePaths } from '@/shared/config/routes';

export function ServiceHistory({
  orders,
  showTable,
}: {
  orders: WorkOrderListItem[];
  showTable: boolean;
}) {
  const [sort, setSort] = useState<OrderSort | null>(null);
  const timeline = sortOrders(orders, {
    key: 'startDate',
    direction: 'descending',
  });
  return (
    <>
      <section className="record-panel record-profile__wide">
        <h2>Repair Timeline</h2>
        {timeline.length ? (
          <ol className="record-profile__timeline">
            {timeline.map((order) => (
              <li key={order.id}>
                <div>
                  <time dateTime={order.startDate}>
                    {formatOrderDate(order.startDate)}
                  </time>{' '}
                  · {formatMoney(order.totalCost)}
                </div>
                <Link
                  to={generatePath(routePaths.orderDetails, { id: order.id })}
                >
                  {order.service} · #{order.orderNumber ?? order.id}
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className="record-profile__notes">No service history yet.</p>
        )}
      </section>
      {showTable && (
        <section className="record-panel record-profile__wide record-profile__orders">
          <h2>
            Service History <span>{orders.length}</span>
          </h2>
          {orders.length > 0 && (
            <WorkOrdersTable
              variant="recent"
              orders={sortOrders(timeline, sort)}
              sort={sort}
              onSortChange={setSort}
            />
          )}
        </section>
      )}
    </>
  );
}
