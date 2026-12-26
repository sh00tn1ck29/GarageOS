import { useId, useRef } from 'react';
import { generatePath, Link } from 'react-router';

import { routePaths } from '@/shared/config/routes';
import { useCanManage } from '@/shared/model/workspace';
import { Icon } from '@/shared/ui/icon';

import { formatMoney, formatOrderDate } from '../model/costs';
import { getWorkOrderStatus } from '../model/statuses';
import type { TableOrder } from '../model/table';
import { columns } from '../model/table';
import type { WorkOrderAction } from '../model/types';

type OrderRowProps = {
  order: TableOrder;
  variant: keyof typeof columns;
  onAction?: (id: string, action: WorkOrderAction) => void;
};

export function OrderRow({ order, variant, onAction }: OrderRowProps) {
  const canManage = useCanManage();
  const menuId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const details = generatePath(routePaths.orderDetails, { id: order.id });
  const status = getWorkOrderStatus(order.status);

  function select(action: WorkOrderAction) {
    document.getElementById(menuId)?.hidePopover();
    trigger.current?.focus({ preventScroll: true });
    onAction?.(order.id, action);
  }

  const cells = {
    id: (
      <Link className="work-orders-table__id" to={details}>
        #{order.orderNumber ?? order.id}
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
    startDate: formatOrderDate(order.startDate),
    deadline: formatOrderDate(order.deadline),
    totalCost: formatMoney(order.totalCost),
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
          ref={trigger}
          aria-label={`Actions for #${order.orderNumber ?? order.id}`}
          popoverTarget={menuId}
        >
          <Icon name="more" strokeWidth={3} />
        </button>
        <div className="work-orders-table__menu" id={menuId} popover="auto">
          <Link to={details}>
            <Icon name="eye" />
            View Details
          </Link>
          {onAction && canManage && (
            <>
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => select('edit')}
              >
                <Icon name="edit" />
                Edit Order
              </button>
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => select('status')}
              >
                <Icon name="circleCheck" />
                Change Status
              </button>
              <button
                type="button"
                className="work-orders-table__cancel"
                aria-haspopup="dialog"
                disabled={order.status === 'cancelled'}
                onClick={() => select('cancel')}
              >
                <Icon name="circleX" />
                Cancel Order
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}
