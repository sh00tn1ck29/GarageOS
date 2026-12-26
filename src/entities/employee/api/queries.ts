import { useQuery } from '@tanstack/react-query';

import type { Tables } from '@/shared/api/database.types';
import { getJson } from '@/shared/api/getJson';
import { fetchAll, getSupabase, requiredValue } from '@/shared/api/supabase';
import { apiBaseUrl } from '@/shared/config/api';
import { useWorkspace } from '@/shared/model/workspace';

import type { Employee } from '../model/types';

export const employeesKey = ['employees'] as const;
export const employeeKey = (id: string) =>
  [...employeesKey, 'detail', id] as const;

function mapEmployee(row: Tables<'employee_summary'>): Employee {
  const availability = requiredValue(row.availability);
  return {
    id: requiredValue(row.id),
    firstName: requiredValue(row.first_name),
    lastName: requiredValue(row.last_name),
    specialization: requiredValue(row.specialization),
    availability: availability === 'on_leave' ? 'onLeave' : availability,
    email: requiredValue(row.email),
    phone: requiredValue(row.phone),
    activeCount: requiredValue(row.active_count),
    completedCount: requiredValue(row.completed_count),
  };
}

function summaries(workshopId: string) {
  return getSupabase()
    .from('employee_summary')
    .select()
    .eq('workshop_id', workshopId);
}

export async function fetchEmployee(
  workshopId: string,
  id: string,
  signal?: AbortSignal,
) {
  const query = summaries(workshopId).eq('id', id);
  if (signal) query.abortSignal(signal);
  const { data, error } = await query.maybeSingle();
  if (error?.code === '22P02') return null;
  if (error) throw new Error('Unable to load employee.');
  return data ? mapEmployee(data) : null;
}

export function useEmployees() {
  const workspace = useWorkspace();
  return useQuery({
    queryKey: employeesKey,
    queryFn: async ({ signal }) => {
      if (!workspace) return getJson<Employee[]>('/employees', signal);
      const rows = await fetchAll(
        (from, to) =>
          summaries(workspace.id)
            .is('archived_at', null)
            .order('created_at')
            .order('id')
            .range(from, to)
            .abortSignal(signal),
        signal,
      );
      return rows.map(mapEmployee);
    },
    enabled: Boolean(workspace || apiBaseUrl),
  });
}

export function useEmployee(id: string) {
  const workspace = useWorkspace();
  return useQuery({
    queryKey: employeeKey(id),
    enabled: Boolean(id && (workspace || apiBaseUrl)),
    queryFn: async ({ signal }): Promise<Employee | null> => {
      if (workspace) return fetchEmployee(workspace.id, id, signal);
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
