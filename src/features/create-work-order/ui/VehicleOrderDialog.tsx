import type { Vehicle } from '@/entities/vehicle';
import { vehicleName } from '@/entities/vehicle';
import { Dialog } from '@/shared/ui/dialog';

import { useCreatingOrder } from '../api/useCreateWorkOrder';
import { WorkOrderForm } from './WorkOrderForm';

export function VehicleOrderDialog({
  vehicle,
  onClose,
}: {
  vehicle: Vehicle;
  onClose: () => void;
}) {
  const { make, model, registration, vin, mileage, owner } = vehicle;
  const saving = useCreatingOrder();
  return (
    <Dialog
      id="vehicle-order"
      busy={saving}
      title="Create Work Order"
      description={vehicleName(vehicle) + ' · ' + registration}
      size="large"
      onClose={onClose}
    >
      <WorkOrderForm
        customerId={vehicle.ownerId}
        vehicleId={vehicle.id}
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
