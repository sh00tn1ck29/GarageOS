import type { Control } from 'react-hook-form';
import { useWatch } from 'react-hook-form';

import { employeeName, useEmployees } from '@/entities/employee';

import type { WorkOrderFormValues } from '../model/types';

type WorkOrderOverviewProps = {
  control: Control<WorkOrderFormValues>;
};

export function WorkOrderOverview({ control }: WorkOrderOverviewProps) {
  const [
    customerName,
    make,
    model,
    registration,
    priority,
    assignedTo,
    scheduledDate,
    dueDate,
  ] = useWatch({
    control,
    name: [
      'customerName',
      'make',
      'model',
      'registration',
      'priority',
      'assignedTo',
      'scheduledDate',
      'dueDate',
    ],
  });

  const { data } = useEmployees();
  const technician = data?.find((row) => row.id === assignedTo);
  return (
    <aside className="work-order-form__aside" aria-label="Order overview">
      <div className="work-order-form__overview">
        <h2>Order overview</h2>
        <p className="work-order-form__overview-description">
          Review the details as you complete the form.
        </p>
        <dl className="work-order-form__summary">
          <div>
            <dt>Customer</dt>
            <dd>{customerName.trim() || 'Not specified'}</dd>
          </div>
          <div>
            <dt>Vehicle</dt>
            <dd>
              {[make.trim(), model.trim()].filter(Boolean).join(' ') ||
                'Not specified'}
            </dd>
          </div>
          <div>
            <dt>Registration</dt>
            <dd>{registration.trim().toUpperCase() || 'Not specified'}</dd>
          </div>
          <div>
            <dt>Priority</dt>
            <dd
              className={
                'work-order-form__priority work-order-form__priority--' +
                priority
              }
            >
              {priority}
            </dd>
          </div>
          <div>
            <dt>Technician</dt>
            <dd>{technician ? employeeName(technician) : 'Unassigned'}</dd>
          </div>
          <div>
            <dt>Scheduled</dt>
            <dd>{scheduledDate || 'Not scheduled'}</dd>
          </div>
          <div>
            <dt>Due date</dt>
            <dd>{dueDate || 'Not specified'}</dd>
          </div>
        </dl>
        <p className="work-order-form__hint">
          Fields marked with <span aria-hidden="true">*</span> are required.
        </p>
      </div>
    </aside>
  );
}
