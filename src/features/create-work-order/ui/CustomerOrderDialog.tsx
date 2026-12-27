import type { Customer } from '@/entities/customer';
import { customerName } from '@/entities/customer';
import { useVehicles } from '@/entities/vehicle';
import { Dialog } from '@/shared/ui/dialog';

import { useCreatingOrder } from '../api/useCreateWorkOrder';
import { WorkOrderForm } from './WorkOrderForm';

export function CustomerOrderDialog({
  customer,
  onClose,
}: {
  customer: Customer;
  onClose: () => void;
}) {
  const { data, isLoading, isError, refetch } = useVehicles();
  const saving = useCreatingOrder();
  const vehicles = data?.filter(
    (row) => row.ownerId === customer.id && row.status !== 'archived',
  );
  return (
    <Dialog
      id="customer-order"
      busy={saving}
      title="Create Work Order"
      description={customerName(customer) + ' · ' + customer.code}
      size="large"
      onClose={onClose}
    >
      {isLoading ? (
        <p role="status">Loading vehicles…</p>
      ) : isError && !data ? (
        <div role="alert" className="record-message">
          Unable to load vehicles.
          <button
            type="button"
            className="record-button"
            onClick={() => refetch()}
          >
            Try again
          </button>
        </div>
      ) : (
        <WorkOrderForm
          customerId={customer.id}
          onCancel={onClose}
          defaults={{
            customerName: customerName(customer),
            phone: customer.phone,
            email: customer.email,
          }}
          vehicles={vehicles}
        />
      )}
    </Dialog>
  );
}
