import type { EmployeeFields, EmployeeRecord } from '@/entities/employee';
import { availability, employeeName } from '@/entities/employee';
import { demoStorageKeys } from '@/shared/config/storage';
import { validEmail, validPhone } from '@/shared/lib/contact';

const seeds: [string, string, string, EmployeeFields['availability']][] = [
  ['Wojciech', 'Lis', 'Diagnostics', 'busy'],
  ['Daniel', 'Czarnecki', 'Brakes & suspension', 'available'],
  ['Marek', 'Bielecki', 'Engine repair', 'available'],
  ['Filip', 'Pawlak', 'Transmission', 'busy'],
  ['Norbert', 'Górski', 'Electrical systems', 'available'],
  ['Katarzyna', 'Baran', 'Hybrid systems', 'available'],
  ['Sebastian', 'Rutkowski', 'General maintenance', 'available'],
  ['Aleksandra', 'Kubiak', 'Air conditioning', 'onLeave'],
];

export const initialTeam = seeds.map(
  ([firstName, lastName, specialization, status], index): EmployeeRecord => ({
    id: 'EMP-' + String(index + 1).padStart(3, '0'),
    firstName,
    lastName,
    specialization,
    availability: status,
    phone: '+48 000 410 ' + (640 + index),
    email:
      (firstName + '.' + lastName)
        .toLowerCase()
        .replaceAll('ł', 'l')
        .normalize('NFD')
        .replace(/\p{M}/gu, '') + '@example.com',
  }),
);

export function validEmployee(value: unknown): value is EmployeeRecord {
  if (!value || typeof value !== 'object') return false;
  const row = value as EmployeeRecord;
  return (
    [
      row.id,
      row.firstName,
      row.lastName,
      row.specialization,
      row.phone,
      row.email,
    ].every((field) => typeof field === 'string' && field.trim()) &&
    typeof row.availability === 'string' &&
    Object.hasOwn(availability, row.availability) &&
    validPhone(row.phone) &&
    validEmail(row.email)
  );
}

const storageKey = demoStorageKeys.employees;
function loadTeam() {
  const team = new Map(initialTeam.map((employee) => [employee.id, employee]));
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (Array.isArray(saved))
      for (const row of saved) {
        if (validEmployee(row)) team.set(row.id, row);
      }
  } catch {
    return team;
  }
  return team;
}

export const employees = loadTeam();

// Only these mechanics existed before work orders stored employee IDs.
const legacyNames = new Map(
  initialTeam.slice(0, 7).map((row) => [employeeName(row), row.id]),
);

export function legacyMechanicId(name: string | null) {
  return name ? (legacyNames.get(name) ?? null) : null;
}

export function saveEmployee(row: EmployeeRecord) {
  employees.set(row.id, row);
  try {
    localStorage.setItem(storageKey, JSON.stringify([...employees.values()]));
  } catch {
    return;
  }
}
