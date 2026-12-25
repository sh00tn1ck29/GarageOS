import type { Vehicle } from '@/entities/vehicle';
import { vehicleName } from '@/entities/vehicle';
import { Dialog } from '@/shared/ui/dialog';

import { WorkOrderForm } from './WorkOrderForm';

export function VehicleOrderDialog({
  vehicle,
  onClose,
}: {
  vehicle: Vehicle;
  onClose: () => void;
}) {
  const { make, model, registration, vin, mileage, owner } = vehicle;
  return (
    <Dialog
      id="vehicle-order"
      title="Create Work Order"
      description={vehicleName(vehicle) + ' · ' + registration}
      size="large"
      onClose={onClose}
    >
      <WorkOrderForm
        onCancel={onClose}
        defaults={{
          make,
          model,
          registration,
          vin,
          mileage: String(mileage),
          customerName: owner.name,
          phone: owner.phone,
        }}
      />
    </Dialog>
  );
}
