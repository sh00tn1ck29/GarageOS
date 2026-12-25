import { useId } from 'react';
import { generatePath, Link } from 'react-router';

import { routePaths } from '@/shared/config/routes';
import { Icon } from '@/shared/ui/icon';

import { getWorkOrderStatus } from '../model/statuses';
import type { TableOrder } from '../model/table';
import { columns } from '../model/table';

const money = new Intl.NumberFormat('pl-PL', {
  style: 'currency',
  currency: 'PLN',
  currencyDisplay: 'code',
});

function formatDate(value?: string | null) {
  return value ? value.split('-').reverse().join('.') : '—';
}

type OrderRowProps = {
  order: TableOrder;
  variant: keyof typeof columns;
};

export function OrderRow({ order, variant }: OrderRowProps) {
  const menuId = useId();
  const details = generatePath(routePaths.orderDetails, { id: order.id });
  const status = getWorkOrderStatus(order.status);

  const cells = {
    id: (
      <Link className="work-orders-table__id" to={details}>
        #{order.id}
      </Link>
    ),
    vehicle: (
      <>
        {order.vehicle}
        {variant === 'full' && (
          <span className="work-orders-table__plate">{order.registration}</span>
        )}
      </>
    ),
    customer: order.customer,
    mechanic: order.mechanic ?? 'Unassigned',
    service: order.service,
    status: (
      <span
        className="work-orders-table__badge"
        style={{ color: status?.fill }}
      >
        <span>{status?.label ?? 'Unknown'}</span>
      </span>
    ),
    startDate: formatDate(order.startDate),
    deadline: formatDate(order.deadline),
    totalCost: money.format(order.totalCost),
  };
  return (
    <tr>
      {columns[variant].map((key) =>
        key === 'id' ? (
          <th key={key} scope="row">
            {cells.id}
          </th>
        ) : (
          <td
            key={key}
            className={`work-orders-table__${key === 'totalCost' ? 'cost' : key}`}
          >
            {cells[key]}
          </td>
        ),
      )}
      <td className="work-orders-table__actions">
        <button
          type="button"
          className="work-orders-table__trigger"
          aria-label={`Actions for #${order.id}`}
          popoverTarget={menuId}
        >
          <Icon name="more" strokeWidth={3} />
        </button>
        <div className="work-orders-table__menu" id={menuId} popover="auto">
          <Link to={details}>View Details</Link>
        </div>
      </td>
    </tr>
  );
}
