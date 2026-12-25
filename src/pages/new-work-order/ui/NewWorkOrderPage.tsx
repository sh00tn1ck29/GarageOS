import './NewWorkOrderPage.scss';

import { Link } from 'react-router';

import { WorkOrderForm } from '@/features/create-work-order';
import { routePaths } from '@/shared/config/routes';
import { Icon } from '@/shared/ui/icon';

export function NewWorkOrderPage() {
  return (
    <div className="new-work-order-page">
      <Link className="new-work-order-page__back" to={routePaths.workOrders}>
        <Icon name="chevronRight" />
        Back to work orders
      </Link>
      <div className="new-work-order-page__heading">
        <p className="new-work-order-page__eyebrow">Work orders</p>
        <h1>New Work Order</h1>
        <p className="new-work-order-page__description">
          Enter customer, vehicle and service details to prepare a new work
          order.
        </p>
      </div>
      <WorkOrderForm />
    </div>
  );
}
