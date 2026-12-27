import './OrderDetailsPage.scss';

import { useState } from 'react';
import { generatePath, Link, useParams } from 'react-router';

import type { WorkOrderDetails } from '@/entities/work-order';
import {
  formatMoney,
  formatOrderDate,
  getWorkOrderStatus,
  isActiveOrder,
  orderCosts,
  useWorkOrder,
} from '@/entities/work-order';
import type { ManageOrderAction } from '@/features/manage-work-order';
import {
  ManageWorkOrderDialog,
  RegisterPaymentDialog,
} from '@/features/manage-work-order';
import { apiBaseUrl, mocksEnabled } from '@/shared/config/api';
import { routePaths } from '@/shared/config/routes';
import { useCanManage, useWorkspace } from '@/shared/model/workspace';

import { OrderBadge, OrderHistory } from './OrderHistory';
import { OrderItems } from './OrderItems';

const actions = [
  ['status', 'Change Status'],
  ['assign', 'Assign Mechanic'],
  ['service', 'Add Service Item'],
  ['part', 'Add Part'],
  ['note', 'Add Note'],
  ['complete', 'Complete Order'],
  ['cancel', 'Cancel Order'],
] as const;

const priorityColors = {
  normal: 'var(--color-info)',
  high: 'var(--color-warning)',
  urgent: 'var(--color-error)',
};

function Order({ order }: { order: WorkOrderDetails }) {
  const [action, setAction] = useState<ManageOrderAction | 'payment' | null>(
    null,
  );
  const workspace = useWorkspace();
  const manager = useCanManage();
  const mechanic =
    workspace?.role === 'mechanic' && workspace.employeeId === order.mechanicId;
  const allowedActions = actions.filter(
    ([key]) =>
      manager ||
      (mechanic &&
        (key === 'note' ||
          (isActiveOrder(order.status) &&
            ['service', 'part', 'status'].includes(key)))),
  );
  const paid = Boolean(order.paidAmount);
  const canEditItems = order.canEditItems ?? (!mechanic && !paid);
  const canRecord =
    workspace &&
    manager &&
    order.status !== 'draft' &&
    order.status !== 'cancelled' &&
    (order.balanceDue ?? 0) > 0;
  const costs = orderCosts(order.services, order.parts);
  const status = getWorkOrderStatus(order.status);
  const cancelled = order.status === 'cancelled';
  return (
    <div className="order-details">
      <div className="order-details__heading">
        <div>
          <h1>#{order.orderNumber ?? order.id}</h1>
          <p>{order.service}</p>
        </div>
        {manager && (
          <button
            type="button"
            className="order-details__edit"
            aria-haspopup="dialog"
            onClick={() => setAction('edit')}
          >
            Edit Order
          </button>
        )}
      </div>
      {!!allowedActions.length && (
        <div
          className="order-details__actions"
          role="group"
          aria-label="Order actions"
        >
          {allowedActions.map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-haspopup="dialog"
              disabled={
                (key === 'complete' &&
                  (cancelled || order.status === 'completed')) ||
                (key === 'cancel' && (cancelled || paid)) ||
                (!canEditItems && (key === 'service' || key === 'part'))
              }
              onClick={() => setAction(key)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <section>
        <h2>Service Information</h2>
        <dl>
          <div>
            <dt>Status</dt>
            <dd>
              <OrderBadge color={status?.fill}>{status?.label}</OrderBadge>
            </dd>
          </div>
          <div>
            <dt>Priority</dt>
            <dd>
              <OrderBadge color={priorityColors[order.priority]}>
                {order.priority}
              </OrderBadge>
            </dd>
          </div>
          <div>
            <dt>Service Type</dt>
            <dd>{order.service}</dd>
          </div>
          <div>
            <dt>Start Date</dt>
            <dd>{formatOrderDate(order.startDate)}</dd>
          </div>
          <div>
            <dt>Estimated Completion</dt>
            <dd>{formatOrderDate(order.deadline)}</dd>
          </div>
          <div>
            <dt>Completed On</dt>
            <dd>{formatOrderDate(order.completedOn)}</dd>
          </div>
          {order.mileageAtIntakeKm != null && (
            <div>
              <dt>Mileage at Intake</dt>
              <dd>{order.mileageAtIntakeKm.toLocaleString('pl-PL')} km</dd>
            </div>
          )}
        </dl>
      </section>
      <section>
        <h2>Customer, Vehicle &amp; Mechanic</h2>
        <dl>
          <div>
            <dt>Customer</dt>
            <dd>
              <Link
                to={generatePath(routePaths.customerDetails, {
                  id: order.customerId,
                })}
              >
                {order.customer}
              </Link>
            </dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{order.phone}</dd>
          </div>
          <div>
            <dt>Vehicle</dt>
            <dd>
              <Link
                to={generatePath(routePaths.vehicleDetails, {
                  id: order.vehicleId,
                })}
              >
                {order.vehicle}
              </Link>
            </dd>
          </div>
          <div>
            <dt>Registration Plate</dt>
            <dd>{order.registration}</dd>
          </div>
          <div>
            <dt>Assigned Mechanic</dt>
            <dd>
              {order.mechanicId && order.mechanic ? (
                <Link
                  to={generatePath(routePaths.employeeDetails, {
                    id: order.mechanicId,
                  })}
                >
                  {order.mechanic}
                </Link>
              ) : manager ? (
                <button
                  type="button"
                  className="order-details__mechanic"
                  aria-haspopup="dialog"
                  onClick={() => setAction('assign')}
                >
                  {order.mechanic ?? 'Unassigned'}
                </button>
              ) : (
                'Unassigned'
              )}
            </dd>
          </div>
        </dl>
      </section>
      <section className="order-details__wide">
        <h2>Problem Description</h2>
        <p>{order.description || 'No description provided.'}</p>
      </section>
      <OrderItems title="Service Items" lines={order.services} />
      <OrderItems title="Spare Parts" lines={order.parts} />
      <section className="order-details__wide">
        <h2>{mechanic ? 'Cost' : 'Cost & Payment'}</h2>
        <dl>
          <div>
            <dt>Labor Cost</dt>
            <dd>{formatMoney(costs.labor)}</dd>
          </div>
          <div>
            <dt>Parts Cost</dt>
            <dd>{formatMoney(costs.parts)}</dd>
          </div>
          <div>
            <dt>Total Cost</dt>
            <dd>{formatMoney(order.totalCost)}</dd>
          </div>
          {!mechanic && (
            <>
              <div>
                <dt>Payment Status</dt>
                <dd>
                  <OrderBadge
                    color={
                      order.paymentDate
                        ? 'var(--color-success)'
                        : 'var(--color-warning)'
                    }
                  >
                    {order.paymentDate
                      ? 'Paid'
                      : paid
                        ? 'Partially Paid'
                        : 'Unpaid'}
                  </OrderBadge>
                </dd>
              </div>
              <div>
                <dt>Payment Date</dt>
                <dd>{formatOrderDate(order.paymentDate)}</dd>
              </div>
              {order.paidAmount != null && (
                <div>
                  <dt>Amount Paid</dt>
                  <dd>{formatMoney(order.paidAmount)}</dd>
                </div>
              )}
              {order.balanceDue != null && (
                <div>
                  <dt>Balance Due</dt>
                  <dd>{formatMoney(order.balanceDue)}</dd>
                </div>
              )}
            </>
          )}
        </dl>
        {canRecord && (
          <button
            className="order-details__payment"
            type="button"
            aria-haspopup="dialog"
            onClick={() => setAction('payment')}
          >
            Record Payment
          </button>
        )}
      </section>
      <OrderHistory order={order} />
      <footer>
        <Link to={routePaths.workOrders}>Back to Work Orders</Link>
        {mocksEnabled && <span>Demo workspace · Mock data</span>}
      </footer>
      {action === 'payment' ? (
        <RegisterPaymentDialog order={order} onClose={() => setAction(null)} />
      ) : (
        action && (
          <ManageWorkOrderDialog
            order={order}
            action={action}
            onClose={() => setAction(null)}
          />
        )
      )}
    </div>
  );
}

export function OrderDetailsPage() {
  const { id = '' } = useParams();
  const workspace = useWorkspace();
  const { data, isLoading, isError, refetch } = useWorkOrder(id);
  if (data) return <Order key={data.id} order={data} />;
  return (
    <div className="order-details">
      <section className="order-details__wide">
        <h1>{workspace ? 'Work Order' : 'Work Order #' + id}</h1>
        {isLoading ? (
          <p role="status">Loading work order…</p>
        ) : isError ? (
          <p role="alert">
            Unable to load this work order.{' '}
            <button type="button" onClick={() => refetch()}>
              Try again
            </button>
          </p>
        ) : (
          <p role="status">
            {workspace || apiBaseUrl
              ? 'Work order not found.'
              : 'Work order data is unavailable.'}
          </p>
        )}
        <Link to={routePaths.workOrders}>Back to Work Orders</Link>
      </section>
    </div>
  );
}
