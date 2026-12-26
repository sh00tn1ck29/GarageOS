import './NewWorkOrderPage.scss';

import { useState } from 'react';
import { Link } from 'react-router';

import type { Customer } from '@/entities/customer';
import type { Vehicle } from '@/entities/vehicle';
import { WorkOrderForm } from '@/features/create-work-order';
import { CustomerDialog } from '@/features/manage-customer';
import { VehicleDialog } from '@/features/manage-vehicle';
import { routePaths } from '@/shared/config/routes';
import { Icon } from '@/shared/ui/icon';

type Selection =
  | { kind: 'customer'; select: (row: Customer) => void }
  | { kind: 'vehicle'; ownerId: string; select: (row: Vehicle) => void };

export function NewWorkOrderPage() {
  const [dialog, setDialog] = useState<Selection | null>(null);
  function close() {
    setDialog(null);
  }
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
      <WorkOrderForm
        addCustomer={(select) => setDialog({ kind: 'customer', select })}
        addVehicle={(ownerId, select) =>
          setDialog({ kind: 'vehicle', ownerId, select })
        }
      />
      {dialog?.kind === 'customer' && (
        <CustomerDialog action="add" onClose={close} onAdded={dialog.select} />
      )}
      {dialog?.kind === 'vehicle' && (
        <VehicleDialog
          action="add"
          onClose={close}
          ownerId={dialog.ownerId}
          onAdded={dialog.select}
        />
      )}
    </div>
  );
}
