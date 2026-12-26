import './EmployeeDetailsPage.scss';

import { useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router';

import type { Employee } from '@/entities/employee';
import {
  AvailabilityBadge,
  EmployeeLabel,
  employeeName,
  useEmployee,
} from '@/entities/employee';
import { EmployeeDialog } from '@/features/manage-employee';
import { apiBaseUrl } from '@/shared/config/api';
import { routePaths } from '@/shared/config/routes';
import { useCanManage, useWorkspace } from '@/shared/model/workspace';
import { RecordTabs } from '@/shared/ui/record-tabs';

import { EmployeeOrders } from './EmployeeOrders';

const tabs = [
  ['assigned', 'Assigned Work Orders'],
  ['completed', 'Completed Repairs'],
] as const;

function Profile({ employee }: { employee: Employee }) {
  const canManage = useCanManage();
  const [editing, setEditing] = useState(false);
  const [params] = useSearchParams();
  const { state } = useLocation();
  const [active, title] = params.get('tab') === 'completed' ? tabs[1] : tabs[0];
  return (
    <div className="record-profile employee-profile">
      <div className="record-heading">
        <div>
          <h1>{employeeName(employee)}</h1>
          <p>{employee.specialization} · Employee Profile</p>
        </div>
        {canManage && (
          <button
            type="button"
            className="record-button record-button--primary"
            aria-haspopup="dialog"
            onClick={() => setEditing(true)}
          >
            Edit Employee
          </button>
        )}
      </div>
      <div className="record-profile__content">
        <section className="record-panel record-profile__wide">
          <h2>Mechanic Information</h2>
          <dl>
            <div>
              <dt>Name</dt>
              <dd>
                <EmployeeLabel employee={employee} />
              </dd>
            </div>
            <div>
              <dt>Specialization</dt>
              <dd>{employee.specialization}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={'tel:' + employee.phone.replace(/[^+\d]/g, '')}>
                  {employee.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={'mailto:' + employee.email}>{employee.email}</a>
              </dd>
            </div>
            <div>
              <dt>Availability</dt>
              <dd>
                <AvailabilityBadge value={employee.availability} />
              </dd>
            </div>
          </dl>
        </section>
      </div>
      <RecordTabs tabs={tabs} active={active}>
        <EmployeeOrders
          key={active}
          id={employee.id}
          completed={active === 'completed'}
          title={title}
        />
      </RecordTabs>
      <Link
        className="record-profile__back"
        to={{ pathname: routePaths.employees, search: state?.directorySearch }}
      >
        Back to Employees
      </Link>
      {canManage && editing && (
        <EmployeeDialog employee={employee} onClose={() => setEditing(false)} />
      )}
    </div>
  );
}

export function EmployeeDetailsPage() {
  const { id = '' } = useParams();
  const workspace = useWorkspace();
  const { data, isLoading, isError, refetch } = useEmployee(id);
  if (data) return <Profile employee={data} key={data.id} />;
  return (
    <div className="record-panel record-message">
      {isLoading ? (
        <p role="status">Loading employee…</p>
      ) : isError ? (
        <>
          <p role="alert">Unable to load employee.</p>
          <button
            className="record-button"
            type="button"
            onClick={() => refetch()}
          >
            Try again
          </button>
        </>
      ) : (
        <p role="status">
          {workspace || apiBaseUrl
            ? 'Employee not found.'
            : 'Employee data is unavailable.'}
        </p>
      )}
      <Link to={routePaths.employees}>Back to Employees</Link>
    </div>
  );
}
