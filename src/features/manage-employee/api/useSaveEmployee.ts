import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { Employee, EmployeeFields } from '@/entities/employee';
import { employeeKey, employeesKey, fetchEmployee } from '@/entities/employee';
import type { TablesUpdate } from '@/shared/api/database.types';
import { getSupabase } from '@/shared/api/supabase';
import { apiBaseUrl } from '@/shared/config/api';
import { useCanManage, useWorkspace } from '@/shared/model/workspace';

async function saveEmployee(
  workshopId: string,
  id: string | undefined,
  values: EmployeeFields,
) {
  const table = getSupabase().from('employees');
  const fields = {
    first_name: values.firstName.trim(),
    last_name: values.lastName.trim(),
    specialization: values.specialization.trim(),
    availability:
      values.availability === 'onLeave' ? 'on_leave' : values.availability,
    phone: values.phone.trim(),
    email: values.email.trim(),
  } satisfies TablesUpdate<'employees'>;
  const request = id
    ? table.update(fields).eq('workshop_id', workshopId).eq('id', id)
    : table.insert({ workshop_id: workshopId, ...fields });
  const { data, error } = await request.select('id').single();
  if (error?.code === '23505')
    throw new Error('This email address is already in use.');
  if (error || !data)
    throw new Error(
      'Unable to save employee. Check the details and try again.',
    );
  const employee = await fetchEmployee(workshopId, data.id);
  if (!employee) throw new Error('Unable to reload the saved employee.');
  return employee;
}

export function useSaveEmployee(id?: string) {
  const client = useQueryClient();
  const workspace = useWorkspace();
  const canManage = useCanManage();
  return useMutation({
    mutationFn: async (values: EmployeeFields): Promise<Employee> => {
      if (!canManage) throw new Error('Employee records are read-only.');
      if (workspace) return saveEmployee(workspace.id, id, values);
      if (!apiBaseUrl) throw new Error('Employee data is unavailable.');
      const response = await fetch(
        apiBaseUrl + '/employees' + (id ? '/' + encodeURIComponent(id) : ''),
        {
          method: id ? 'PATCH' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(values),
        },
      );
      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(
          error?.message || 'Unable to save employee. Please try again.',
        );
      }
      return response.json();
    },
    onSuccess: async (employee) => {
      client.setQueryData(employeeKey(employee.id), employee);
      await Promise.all([
        client.invalidateQueries({ queryKey: employeesKey, exact: true }),
        client.invalidateQueries({ queryKey: ['work-orders'] }),
        client.invalidateQueries({
          queryKey: ['dashboard', 'recent-work-orders'],
        }),
      ]);
    },
  });
}
