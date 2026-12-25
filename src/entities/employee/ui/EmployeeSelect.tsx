import type { ComponentPropsWithRef } from 'react';

import { useEmployees } from '../api/queries';
import { availability, employeeName } from '../model/types';

type Props = ComponentPropsWithRef<'select'> & {
  label: string;
  id: string;
  current?: { id: string; name: string };
};

export function EmployeeSelect({ label, id, current, ...props }: Props) {
  const { data, isLoading, isError, refetch } = useEmployees();
  const names = new Map<string, number>();
  for (const row of data ?? []) {
    const name = employeeName(row);
    names.set(name, (names.get(name) ?? 0) + 1);
  }
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      {isError ? (
        <div role="alert">
          Unable to load employees.{' '}
          <button
            className="record-button"
            type="button"
            onClick={() => refetch()}
          >
            Try again
          </button>
        </div>
      ) : isLoading ? (
        <span role="status">Loading employees…</span>
      ) : (
        <select {...props} id={id}>
          <option value="">Unassigned</option>
          {current && !data?.some((row) => row.id === current.id) && (
            <option value={current.id}>
              {current.name} · Not in directory
            </option>
          )}
          {data?.map((row) => (
            <option key={row.id} value={row.id}>
              {employeeName(row)}
              {names.get(employeeName(row))! > 1 && ' · ' + row.email}
              {' · '}
              {row.specialization} · {availability[row.availability].label}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
