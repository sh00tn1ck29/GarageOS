import type { CustomerRecord } from '@/entities/customer';
import { customerName } from '@/entities/customer';
import { demoStorageKeys } from '@/shared/config/storage';
import { calendarDate } from '@/shared/lib/calendarDate';
import { validEmail, validPhone } from '@/shared/lib/contact';

import { seedOwners } from './vehicleSeeds';

const storageKey = demoStorageKeys.customers;
export const customerCode = (n: number) => 'CUS-' + String(n).padStart(3, '0');

const defaults = seedOwners.map(
  ({ id, name, phone }, index): CustomerRecord => {
    const [firstName, ...rest] = name.split(' ');
    const email =
      name
        .toLowerCase()
        .replaceAll('ł', 'l')
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .replaceAll(' ', '.') + '@example.com';
    return {
      id,
      code: customerCode(index + 1),
      firstName: firstName!,
      lastName: rest.join(' '),
      phone,
      email,
      city: 'Warsaw',
      address: 'ul. Rzemieślnicza ' + (12 + index),
      registeredOn: calendarDate(new Date(), -360 + index * 5),
      notes:
        index === 0
          ? 'Prefers a phone call before any additional work is approved.'
          : '',
    };
  },
);

export function isCustomer(value: unknown): value is CustomerRecord {
  if (!value || typeof value !== 'object') return false;
  const row = value as CustomerRecord;
  return (
    [
      row.id,
      row.code,
      row.firstName,
      row.lastName,
      row.phone,
      row.registeredOn,
    ].every((field) => typeof field === 'string' && field.trim()) &&
    [row.city, row.address, row.email, row.notes].every(
      (field) => typeof field === 'string',
    ) &&
    validPhone(row.phone) &&
    validEmail(row.email)
  );
}

function loadCustomers(): CustomerRecord[] {
  try {
    const saved: unknown = JSON.parse(
      localStorage.getItem(storageKey) ?? 'null',
    );
    if (Array.isArray(saved) && saved.every(isCustomer)) return saved;
  } catch {
    return defaults;
  }
  return defaults;
}

export const customers = new Map(loadCustomers().map((row) => [row.id, row]));
export function saveCustomers() {
  try {
    localStorage.setItem(storageKey, JSON.stringify([...customers.values()]));
  } catch {
    return;
  }
}
export function getOwner(id: string) {
  const customer = customers.get(id);
  return (
    customer && { id, name: customerName(customer), phone: customer.phone }
  );
}
