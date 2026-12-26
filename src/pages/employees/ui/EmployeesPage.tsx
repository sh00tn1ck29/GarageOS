import './EmployeesPage.scss';

import { useState } from 'react';
import {
  generatePath,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router';

import type { Employee } from '@/entities/employee';
import { availability, useEmployees } from '@/entities/employee';
import { EmployeeDialog } from '@/features/manage-employee';
import { apiBaseUrl } from '@/shared/config/api';
import { routePaths } from '@/shared/config/routes';
import { useCanManage, useWorkspace } from '@/shared/model/workspace';
import { CompactSort, DirectoryTable } from '@/shared/ui/directory-table';
import { Icon } from '@/shared/ui/icon';
import { Pagination } from '@/shared/ui/pagination';

import { columns, employeeDirectory } from '../model/directory';
import { EmployeeRow } from './EmployeeRow';

export function EmployeesPage() {
  const canManage = useCanManage();
  const available = Boolean(useWorkspace() || apiBaseUrl);
  const { data = [], isLoading, isError, refetch } = useEmployees();
  const [params, setParams] = useSearchParams();
  const { search } = useLocation();
  const navigate = useNavigate();
  const [selection, setSelection] = useState<'add' | Employee | null>(null);
  const { rows, pagination, sort, descending, filter } = employeeDirectory(
    data,
    params,
  );

  function change(values: Record<string, string>) {
    const next = new URLSearchParams(params);
    if (!('page' in values)) next.delete('page');
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: !('page' in values), preventScrollReset: true });
  }

  return (
    <div className="directory employees">
      <div className="record-heading">
        <div>
          <h1>Employees</h1>
          <p>Manage your mechanics, availability and workload.</p>
        </div>
        {canManage && (
          <button
            type="button"
            className="record-button record-button--primary"
            aria-haspopup="dialog"
            disabled={!available}
            onClick={() => setSelection('add')}
          >
            <Icon name="plus" />
            Add Employee
          </button>
        )}
      </div>
      <section
        className="record-panel"
        aria-label="Workshop team"
        aria-busy={isLoading}
      >
        <h2>
          Workshop Team
          {!isLoading && !isError && available && (
            <span aria-live="polite">{pagination.total}</span>
          )}
        </h2>
        <div className="directory__filters">
          <input
            type="search"
            aria-label="Search employees"
            placeholder="Search employees"
            value={params.get('q') ?? ''}
            onChange={(event) => change({ q: event.target.value })}
          />
          <select
            aria-label="Availability filter"
            value={filter}
            onChange={(event) => change({ availability: event.target.value })}
          >
            <option value="">All Availability</option>
            {Object.entries(availability).map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <CompactSort
            label="Sort employees by"
            columns={columns}
            sort={sort}
            descending={descending}
            onChange={(key, desc) =>
              change({ sort: key ?? '', direction: desc ? 'desc' : '' })
            }
          />
          {(params.get('q') || filter) && (
            <button
              type="button"
              className="record-button"
              onClick={() => change({ q: '', availability: '' })}
            >
              Clear Filters
            </button>
          )}
        </div>
        {!available ? (
          <p role="status" className="record-message">
            Employee data is unavailable.
          </p>
        ) : isLoading ? (
          <p className="record-message" role="status">
            Loading employees…
          </p>
        ) : isError ? (
          <div className="record-message" role="alert">
            Unable to load employees.
            <button
              className="record-button"
              type="button"
              onClick={() => refetch()}
            >
              Try again
            </button>
          </div>
        ) : !rows.length ? (
          <p role="status" className="record-message">
            {data.length
              ? 'No employees match these filters.'
              : 'No employees yet.'}
          </p>
        ) : (
          <>
            <DirectoryTable
              label="Employees"
              columns={columns}
              sort={sort}
              descending={descending}
              change={change}
            >
              {rows.map((employee) => (
                <EmployeeRow
                  key={employee.id}
                  employee={employee}
                  directorySearch={search}
                  onEdit={() => setSelection(employee)}
                />
              ))}
            </DirectoryTable>
            <Pagination
              label="Employee pagination"
              {...pagination}
              onPageChange={(page) =>
                change({ page: page === 1 ? '' : String(page) })
              }
            />
          </>
        )}
      </section>
      {canManage && selection && (
        <EmployeeDialog
          employee={selection === 'add' ? undefined : selection}
          onClose={() => setSelection(null)}
          onAdded={(employee) =>
            navigate(
              generatePath(routePaths.employeeDetails, { id: employee.id }),
              { state: { directorySearch: search } },
            )
          }
        />
      )}
    </div>
  );
}
