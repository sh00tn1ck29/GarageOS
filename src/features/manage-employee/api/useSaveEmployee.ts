import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { Employee, EmployeeFields } from '@/entities/employee';
import { employeeKey, employeesKey } from '@/entities/employee';
import { apiBaseUrl } from '@/shared/config/api';

export function useSaveEmployee(id?: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (values: EmployeeFields): Promise<Employee> => {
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
      ]);
    },
  });
}
