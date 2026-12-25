import type { VehicleFields } from '@/entities/vehicle';
import { fuels, transmissions, vinPattern } from '@/entities/vehicle';
import { demoStorageKeys } from '@/shared/config/storage';

import { customers } from './customerRecords';
import { orderVehicles, seedOwners, seeds } from './vehicleSeeds';

const prefixes: Record<string, string> = {
  Honda: 'SHH',
  Toyota: 'SB1',
  BMW: 'WBA',
  Audi: 'WAU',
  'Mercedes-Benz': 'WDD',
  Volkswagen: 'WVW',
  Mazda: 'JMZ',
  Subaru: 'JF1',
  Ford: 'WF0',
  Lexus: 'JTH',
  Kia: 'KNA',
  Škoda: 'TMB',
  Volvo: 'YV1',
  Renault: 'VF1',
  Hyundai: 'TMA',
  Opel: 'W0L',
  Nissan: 'SJN',
};
export type VehicleRecord = VehicleFields & { id: string; archived: boolean };
const defaults = seeds.map(
  ([name, registration, owner], index): VehicleRecord => {
    const make = name.split(' ')[0]!;
    const diesel = index % 3 === 1;
    return {
      id: 'V-' + (100 + index),
      make,
      model: name.slice(make.length + 1),
      registration,
      vin: prefixes[make] + 'ZZZ' + String(10000000000 + index * 2337),
      mileage: 38200 + index * 7357,
      year: 2024 - ((3 * index) % 13),
      fuel: diesel ? 'Diesel' : 'Petrol',
      transmission: index % 2 === 0 ? 'Manual' : 'Automatic',
      engine:
        make === 'Honda'
          ? '1.5 VTEC Turbo'
          : diesel
            ? '2.0 Diesel'
            : '1.6 Petrol',
      ownerId: seedOwners.find((item) => item.name === owner)!.id,
      archived: false,
      notes:
        index === 0 ? 'Customer keeps the locking wheel nut in the boot.' : '',
    };
  },
);

export function validRecord(record: VehicleRecord) {
  return (
    record &&
    ['id', 'make', 'model', 'registration', 'engine'].every((key) => {
      const value = record[key as keyof VehicleRecord];
      return typeof value === 'string' && value.trim();
    }) &&
    typeof record.notes === 'string' &&
    typeof record.archived === 'boolean' &&
    typeof record.vin === 'string' &&
    vinPattern.test(record.vin) &&
    Number.isInteger(record.year) &&
    record.year >= 1886 &&
    record.year <= new Date().getFullYear() + 1 &&
    Number.isSafeInteger(record.mileage) &&
    record.mileage >= 0 &&
    fuels.includes(record.fuel) &&
    transmissions.includes(record.transmission) &&
    customers.has(record.ownerId)
  );
}

const key = demoStorageKeys.vehicles;
function loadRecords(): VehicleRecord[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (
      Array.isArray(data) &&
      data.every(validRecord) &&
      defaults
        .slice(0, orderVehicles.length)
        .every((seed) => data.some((row) => row.id === seed.id))
    )
      return data;
  } catch {
    return defaults;
  }
  return defaults;
}
export const records = new Map(
  loadRecords().map((record) => [record.id, record]),
);
export function saveRecords() {
  try {
    localStorage.setItem(key, JSON.stringify([...records.values()]));
  } catch {
    return;
  }
}
