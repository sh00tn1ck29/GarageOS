export {
  fetchVehicle,
  useVehicle,
  useVehicles,
  vehicleKey,
  vehiclesKey,
} from './api/queries';
export type { Vehicle, VehicleFields, VehicleOwner } from './model/vehicle';
export {
  fuels,
  mileageLabel,
  transmissions,
  vehicleName,
  vehicleStatuses,
  vinPattern,
} from './model/vehicle';
export { VehicleStatus } from './ui/VehicleStatus';
