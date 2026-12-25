import type { Vehicle } from '@/entities/vehicle';
import { vehicleName, vehicleStatuses } from '@/entities/vehicle';
import { paginate } from '@/shared/lib/paginate';

export const columns = [
  ['name', 'Vehicle'],
  ['registration', 'Registration Plate'],
  ['vin', 'VIN'],
  ['year', 'Year'],
  ['mileage', 'Mileage'],
  ['owner', 'Owner'],
  ['lastService', 'Last Service'],
  ['status', 'Status'],
] as const;
type VehicleColumn = (typeof columns)[number][0];

const collator = new Intl.Collator('pl-PL', {
  numeric: true,
  sensitivity: 'base',
});
const normalize = (value: string) =>
  value.toLocaleLowerCase('pl-PL').replace(/[\s-]/g, '');

function sortValue(row: Vehicle, key: VehicleColumn) {
  switch (key) {
    case 'name':
      return vehicleName(row);
    case 'status':
      return vehicleStatuses[row.status].label;
    case 'owner':
      return row.owner.name;
    default:
      return row[key];
  }
}

export function directory(vehicles: Vehicle[], params: URLSearchParams) {
  const query = normalize(params.get('q') ?? '');
  const make = params.get('make');
  const status = params.get('status');
  const sort = columns.find(([key]) => key === params.get('sort'))?.[0];
  const descending = params.get('direction') === 'desc';
  const filtered = vehicles.filter(
    (vehicle) =>
      (!make || vehicle.make === make) &&
      (!status || vehicle.status === status) &&
      (!query ||
        [
          vehicleName(vehicle),
          vehicle.registration,
          vehicle.vin,
          vehicle.owner.name,
        ].some((value) => normalize(value).includes(query))),
  );
  if (sort)
    filtered.sort((a, b) => {
      const x = sortValue(a, sort);
      const y = sortValue(b, sort);
      if (x === null || y === null)
        return Number(x === null) - Number(y === null);
      return (descending ? -1 : 1) * collator.compare(String(x), String(y));
    });
  const manufacturers = Array.from(
    new Set(vehicles.map((vehicle) => vehicle.make)),
  ).sort(collator.compare);
  return { ...paginate(filtered, params), sort, descending, manufacturers };
}
