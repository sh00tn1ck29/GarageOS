import { useId, useRef } from 'react';
import { generatePath, Link } from 'react-router';

import type { Customer } from '@/entities/customer';
import { customerName } from '@/entities/customer';
import { formatMoney } from '@/entities/work-order';
import { routePaths } from '@/shared/config/routes';
import { useCanManage } from '@/shared/model/workspace';
import { Icon } from '@/shared/ui/icon';

type Action = 'edit' | 'delete' | 'order';
type Props = {
  customer: Customer;
  onAction: (action: Action) => void;
};

export function CustomerRow({ customer, onAction }: Props) {
  const canManage = useCanManage();
  const menu = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const target = generatePath(routePaths.customerDetails, { id: customer.id });
  const name = customerName(customer);
  function select(action: Action) {
    document.getElementById(menu)?.hidePopover();
    trigger.current?.focus({ preventScroll: true });
    onAction(action);
  }
  return (
    <tr>
      <td>{customer.code}</td>
      <th scope="row">
        <Link to={target}>{name}</Link>
      </th>
      <td>{customer.phone}</td>
      <td>{customer.email || '—'}</td>
      <td>{customer.vehicleCount}</td>
      <td>{customer.orderCount}</td>
      <td>{formatMoney(customer.totalSpending)}</td>
      <td>
        <button
          ref={trigger}
          type="button"
          className="directory__trigger"
          popoverTarget={menu}
          aria-label={'Actions for ' + name}
        >
          <Icon name="more" strokeWidth={3} />
        </button>
        <div id={menu} className="directory__menu" popover="auto">
          <Link to={target}>
            <Icon name="eye" />
            View Details
          </Link>
          {canManage && (
            <>
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => select('edit')}
              >
                <Icon name="edit" />
                Edit Customer
              </button>
              <button
                className="directory__delete"
                type="button"
                aria-haspopup="dialog"
                onClick={() => select('delete')}
              >
                <Icon name="circleX" />
                Delete Customer
              </button>
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => select('order')}
              >
                <Icon name="clipboard" />
                Create Work Order
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}
