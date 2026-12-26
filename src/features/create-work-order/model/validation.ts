import type { FieldErrors, Resolver } from 'react-hook-form';

import type { WorkOrderFormValues } from './types';

export const initialValues: WorkOrderFormValues = {
  customerId: '',
  vehicleId: '',
  customerName: '',
  phone: '',
  email: '',
  make: '',
  model: '',
  registration: '',
  vin: '',
  mileage: '',
  title: '',
  description: '',
  priority: 'normal',
  assignedTo: '',
  scheduledDate: '',
  dueDate: '',
  notes: '',
};

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T12:00:00Z');
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function invalid(message: string) {
  return { type: 'validate', message };
}

export const workOrderResolver: Resolver<WorkOrderFormValues, boolean> = (
  values,
  linked,
) => {
  const errors: FieldErrors<WorkOrderFormValues> = {};
  const required: (keyof WorkOrderFormValues)[] = linked
    ? ['customerId', 'vehicleId', 'title', 'description']
    : [
        'customerName',
        'phone',
        'make',
        'model',
        'registration',
        'title',
        'description',
      ];
  for (const field of required) {
    if (!values[field].trim())
      errors[field] = { type: 'required', message: 'This field is required.' };
  }
  const phoneDigits = values.phone.replace(/\D/g, '');
  if (
    values.phone.trim() &&
    (!/^\+?[\d\s().-]{7,25}$/.test(values.phone.trim()) ||
      phoneDigits.length < 7 ||
      phoneDigits.length > 15)
  )
    errors.phone = invalid('Enter a valid phone number.');
  if (
    values.email.trim() &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())
  )
    errors.email = invalid('Enter a valid email address.');
  if (values.vin.trim() && !/^[A-HJ-NPR-Z0-9]{17}$/i.test(values.vin.trim()))
    errors.vin = invalid(
      'VIN must contain 17 letters and digits, excluding I, O and Q.',
    );
  if (
    values.mileage.trim() &&
    (!/^\d+$/.test(values.mileage) ||
      !Number.isSafeInteger(Number(values.mileage)))
  )
    errors.mileage = invalid(
      'Enter a whole number of kilometres, zero or greater.',
    );
  if (values.scheduledDate && !isValidDate(values.scheduledDate))
    errors.scheduledDate = invalid('Enter a valid date.');
  if (values.dueDate && !isValidDate(values.dueDate))
    errors.dueDate = invalid('Enter a valid date.');
  if (
    values.scheduledDate &&
    values.dueDate &&
    !errors.scheduledDate &&
    !errors.dueDate &&
    values.dueDate < values.scheduledDate
  )
    errors.dueDate = invalid('Due date cannot be before the scheduled date.');

  if (Object.keys(errors).length) return { values: {}, errors };

  const normalized = Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, value.trim()]),
  ) as WorkOrderFormValues;
  normalized.registration = normalized.registration.toUpperCase();
  normalized.vin = normalized.vin.toUpperCase();
  return { values: normalized, errors: {} };
};
