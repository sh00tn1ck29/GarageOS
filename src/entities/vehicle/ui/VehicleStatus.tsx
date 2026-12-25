import './Vehicle.scss';

import type { Vehicle } from '../model/vehicle';
import { vehicleStatuses } from '../model/vehicle';

export function VehicleStatus({ status }: { status: Vehicle['status'] }) {
  const { color, label } = vehicleStatuses[status];
  return (
    <span className="vehicle-status" style={{ color }}>
      <span>{label}</span>
    </span>
  );
}
