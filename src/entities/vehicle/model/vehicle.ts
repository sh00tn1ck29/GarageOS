export const vehicleStatuses = {
  inService: { label: 'In Service', color: 'var(--color-progress)' },
  booked: { label: 'Booked', color: 'var(--color-info)' },
  ready: { label: 'Ready', color: 'var(--color-success)' },
  archived: { label: 'Archived', color: 'var(--color-text-muted)' },
} as const;

export const fuels = ['Petrol', 'Diesel', 'Hybrid', 'Electric', 'LPG'] as const;
export const transmissions = ['Manual', 'Automatic'] as const;
export type VehicleOwner = { id: string; name: string; phone: string };
export type VehicleFields = {
  make: string;
  model: string;
  registration: string;
  vin: string;
  year: number;
  engine: string;
  fuel: (typeof fuels)[number];
  transmission: (typeof transmissions)[number];
  mileage: number;
  ownerId: string;
  notes: string;
};
export type Vehicle = VehicleFields & {
  id: string;
  owner: VehicleOwner;
  status: keyof typeof vehicleStatuses;
  lastService: string | null;
  repairCosts: number;
  orderCount: number;
};
export const vehicleName = (vehicle: Pick<VehicleFields, 'make' | 'model'>) =>
  vehicle.make + ' ' + vehicle.model;
const kilometers = new Intl.NumberFormat('pl-PL');
export const mileageLabel = (km: number) => kilometers.format(km) + ' km';
export const vinPattern = /^[A-HJ-NPR-Z0-9]{17}$/i;
