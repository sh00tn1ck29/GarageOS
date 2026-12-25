import './WorkOrdersTable.scss';

import { Icon } from '@/shared/ui/icon';

import type { OrderColumn, OrderSort } from '../model/table';
import { columns, labels } from '../model/table';
import type {
  WorkOrderAction,
  WorkOrderListItem,
  WorkOrderSummary,
} from '../model/types';
import { OrderRow } from './OrderRow';

type WorkOrdersTableProps = {
  label?: string;
  sort: OrderSort | null;
  onSortChange: (sort: OrderSort) => void;
} & (
  | { variant: 'recent'; orders: readonly WorkOrderSummary[]; onAction?: never }
  | {
      variant: 'full';
      orders: readonly WorkOrderListItem[];
      onAction: (id: string, action: WorkOrderAction) => void;
    }
);

export function WorkOrdersTable({
  variant,
  label,
  orders,
  sort,
  onSortChange,
  onAction,
}: WorkOrdersTableProps) {
  const fields = columns[variant];

  function toggleSort(key: OrderColumn) {
    onSortChange({
      key,
      direction:
        sort?.key === key && sort.direction === 'ascending'
          ? 'descending'
          : 'ascending',
    });
  }

  return (
    <div
      className={`work-orders-table work-orders-table--${variant}`}
      role="region"
      aria-label="Work orders table"
      tabIndex={0}
    >
      <table
        className="work-orders-table__table"
        aria-label={
          label ??
          (variant === 'recent' ? 'Recent work orders' : 'All work orders')
        }
      >
        <thead>
          <tr>
            {fields.map((key) => {
              const direction = sort?.key === key ? sort.direction : undefined;
              return (
                <th key={key} scope="col" aria-sort={direction}>
                  <button type="button" onClick={() => toggleSort(key)}>
                    {labels[key]}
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
            <th scope="col" className="work-orders-table__actions">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <OrderRow
              key={order.id}
              order={order}
              variant={variant}
              onAction={onAction}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
