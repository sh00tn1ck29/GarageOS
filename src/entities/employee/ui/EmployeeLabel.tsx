import './EmployeeLabel.scss';

import type { Employee } from '../model/types';
import { availability, employeeName } from '../model/types';

export function EmployeeLabel({ employee }: { employee: Employee }) {
  return (
    <span className="employee-label">
      <span aria-hidden="true">
        {employee.firstName[0]}
        {employee.lastName[0]}
      </span>
      {employeeName(employee)}
    </span>
  );
}

export function AvailabilityBadge({
  value,
}: {
  value: Employee['availability'];
}) {
  const { color, label } = availability[value];
  return (
    <span className="employee-availability" style={{ color }}>
      <span>{label}</span>
    </span>
  );
}
