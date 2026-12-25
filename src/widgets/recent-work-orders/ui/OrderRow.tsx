import { useId } from 'react';
import { generatePath, Link } from 'react-router';

import type { WorkOrderSummary } from '@/entities/work-order';
import { getWorkOrderStatus } from '@/entities/work-order';
import { routePaths } from '@/shared/config/routes';
import { Icon } from '@/shared/ui/icon';

const money = new Intl.NumberFormat('pl-PL', {
  style: 'currency',
  currency: 'PLN',
  currencyDisplay: 'code',
});

export function OrderRow({ order }: { order: WorkOrderSummary }) {
  const menuId = useId();
  const details = generatePath(routePaths.orderDetails, { id: order.id });
  const status = getWorkOrderStatus(order.status);

  return (
    <tr>
      <th scope="row">
        <Link className="recent-orders__id" to={details}>
          #{order.id}
        </Link>
      </th>
      <td className="recent-orders__vehicle">{order.vehicle}</td>
      <td>{order.customer}</td>
      <td>{order.service}</td>
      <td>
        <span className="recent-orders__badge" style={{ color: status?.fill }}>
          <span>{status?.label ?? 'Unknown'}</span>
        </span>
      </td>
      <td className="recent-orders__cost">{money.format(order.totalCost)}</td>
      <td className="recent-orders__actions">
        <button
          type="button"
          className="recent-orders__trigger"
          aria-label={`Actions for #${order.id}`}
          popoverTarget={menuId}
        >
          <Icon name="more" strokeWidth={3} />
        </button>
        <div className="recent-orders__menu" id={menuId} popover="auto">
          <Link to={details}>View Details</Link>
        </div>
      </td>
    </tr>
  );
}
