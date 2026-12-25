import { useQuery } from '@tanstack/react-query';

import { getJson } from '@/shared/api/getJson';
import { apiBaseUrl } from '@/shared/config/api';

import type { Employee } from '../model/types';

export const employeesKey = ['employees'] as const;
export const employeeKey = (id: string) =>
  [...employeesKey, 'detail', id] as const;

export function useEmployees() {
  return useQuery({
    queryKey: employeesKey,
    queryFn: ({ signal }) => getJson<Employee[]>('/employees', signal),
    enabled: Boolean(apiBaseUrl),
  });
}

export function useEmployee(id: string) {
  return useQuery({
    queryKey: employeeKey(id),
    enabled: Boolean(id && apiBaseUrl),
    queryFn: async ({ signal }): Promise<Employee | null> => {
      const response = await fetch(
        apiBaseUrl + '/employees/' + encodeURIComponent(id),
        { signal, headers: { Accept: 'application/json' } },
      );
      if (response.status === 404) return null;
      if (!response.ok) throw new Error('Unable to load employee.');
      return response.json();
    },
  });
}
