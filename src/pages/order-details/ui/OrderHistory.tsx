import type { ReactNode } from 'react';

import type { WorkOrderDetails } from '@/entities/work-order';
import { formatOrderDate, getWorkOrderStatus } from '@/entities/work-order';
import { useWorkspace } from '@/shared/model/workspace';

export function OrderBadge({
  color,
  children,
}: {
  color?: string;
  children: ReactNode;
}) {
  return (
    <span className="order-details__badge" style={{ color }}>
      <span>{children}</span>
    </span>
  );
}

export function OrderHistory({ order }: { order: WorkOrderDetails }) {
  const viewer = useWorkspace()?.role === 'viewer';
  return (
    <>
      <section>
        <h2>Status Timeline</h2>
        <ol className="order-details__timeline">
          {order.timeline.map((entry, i) => {
            const status = getWorkOrderStatus(entry.status);
            return (
              <li key={i}>
                <OrderBadge color={status?.fill}>{status?.label}</OrderBadge>
                <time dateTime={entry.date}>{formatOrderDate(entry.date)}</time>
              </li>
            );
          })}
        </ol>
      </section>
      {!viewer && (
        <section>
          <h2>Internal Notes</h2>
          {order.notes.length ? (
            <ul className="order-details__notes">
              {order.notes.map((note, i) => (
                <li key={i}>
                  <time dateTime={note.date}>{formatOrderDate(note.date)}</time>
                  <p>{note.text}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p>No internal notes yet.</p>
          )}
        </section>
      )}
    </>
  );
}
