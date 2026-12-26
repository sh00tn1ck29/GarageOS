import { useId, useRef } from 'react';
import { generatePath, Link } from 'react-router';

import type { Employee } from '@/entities/employee';
import {
  AvailabilityBadge,
  EmployeeLabel,
  employeeName,
} from '@/entities/employee';
import { routePaths } from '@/shared/config/routes';
import { useCanManage } from '@/shared/model/workspace';
import { Icon } from '@/shared/ui/icon';

type Props = {
  employee: Employee;
  directorySearch: string;
  onEdit: () => void;
};

export function EmployeeRow({ employee, directorySearch, onEdit }: Props) {
  const canManage = useCanManage();
  const menu = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const target = generatePath(routePaths.employeeDetails, { id: employee.id });
  const name = employeeName(employee);
  const [mailbox, domain] = employee.email.split('@');
  const state = { directorySearch };

  function edit() {
    document.getElementById(menu)?.hidePopover();
    trigger.current?.focus({ preventScroll: true });
    onEdit();
  }

  return (
    <tr>
      <th scope="row" className="employees__name">
        <Link to={target} state={state}>
          <EmployeeLabel employee={employee} />
        </Link>
      </th>
      <td className="employees__specialization">{employee.specialization}</td>
      <td className="employees__phone">
        <a href={'tel:' + employee.phone.replace(/[^+\d]/g, '')}>
          {employee.phone}
        </a>
      </td>
      <td className="employees__email">
        <a href={'mailto:' + employee.email}>
          {mailbox}
          <wbr />@{domain}
        </a>
      </td>
      <td className="employees__availability">
        <AvailabilityBadge value={employee.availability} />
      </td>
      <td className="employees__count employees__active">
        <Link
          to={target}
          state={state}
          aria-label={name + ', active orders, ' + employee.activeCount}
        >
          <span>Active Orders</span> {employee.activeCount}
        </Link>
      </td>
      <td className="employees__count employees__completed">
        <Link
          to={target + '?tab=completed'}
          state={state}
          aria-label={name + ', completed orders, ' + employee.completedCount}
        >
          <span>Completed Orders</span> {employee.completedCount}
        </Link>
      </td>
      <td className="employees__actions">
        <button
          ref={trigger}
          type="button"
          className="directory__trigger"
          popoverTarget={menu}
          aria-label={'Actions for ' + name}
        >
          <Icon name="more" strokeWidth={3} />
        </button>
        <div id={menu} className="directory__menu" popover="auto">
          <Link to={target} state={state}>
            <Icon name="eye" />
            Employee Details
          </Link>
          {canManage && (
            <button type="button" aria-haspopup="dialog" onClick={edit}>
              <Icon name="edit" />
              Edit Employee
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}
