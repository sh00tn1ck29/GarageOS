export const availability = {
  available: { label: 'Available', color: 'var(--color-success)' },
  busy: { label: 'Busy', color: 'var(--color-warning)' },
  onLeave: { label: 'On Leave', color: 'var(--color-text-muted)' },
} as const;

export type EmployeeFields = {
  firstName: string;
  lastName: string;
  specialization: string;
  availability: keyof typeof availability;
  email: string;
  phone: string;
};
export type EmployeeRecord = EmployeeFields & { id: string };
export type Employee = EmployeeRecord & {
  activeCount: number;
  completedCount: number;
};
export function employeeName(
  employee: Pick<EmployeeFields, 'firstName' | 'lastName'>,
) {
  return employee.firstName + ' ' + employee.lastName;
}
