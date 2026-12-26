import { useQuery } from '@tanstack/react-query';

import type { Tables } from '@/shared/api/database.types';
import { getJson } from '@/shared/api/getJson';
import { fetchAll, getSupabase, requiredValue } from '@/shared/api/supabase';
import { apiBaseUrl } from '@/shared/config/api';
import { useWorkspace } from '@/shared/model/workspace';

import type { Customer } from '../model/types';

export const customersKey = ['customers'] as const;
export const customerKey = (id: string) =>
  [...customersKey, 'detail', id] as const;

function mapCustomer(row: Tables<'customer_summary'>): Customer {
  return {
    id: requiredValue(row.id),
    code: requiredValue(row.code),
    firstName: requiredValue(row.first_name),
    lastName: requiredValue(row.last_name),
    phone: requiredValue(row.phone),
    email: row.email ?? '',
    city: row.city ?? '',
    address: row.address ?? '',
    notes: row.notes ?? '',
    registeredOn: requiredValue(row.registered_on),
    vehicleCount: requiredValue(row.vehicle_count),
    orderCount: requiredValue(row.order_count),
    activeCount: requiredValue(row.active_count),
    completedCount: requiredValue(row.completed_count),
    totalSpending: requiredValue(row.total_spending),
  };
}

function summaries(workshopId: string) {
  return getSupabase()
    .from('customer_summary')
    .select()
    .eq('workshop_id', workshopId);
}

export async function fetchCustomer(
  workshopId: string,
  id: string,
  signal?: AbortSignal,
) {
  const query = summaries(workshopId).eq('id', id);
  if (signal) query.abortSignal(signal);
  const { data, error } = await query.maybeSingle();
  if (error?.code === '22P02') return null;
  if (error) throw new Error('Unable to load customer.');
  return data ? mapCustomer(data) : null;
}

export function useCustomers() {
  const workspace = useWorkspace();
  return useQuery({
    queryKey: customersKey,
    queryFn: async ({ signal }) => {
      if (!workspace) return getJson<Customer[]>('/customers', signal);
      const rows = await fetchAll(
        (from, to) =>
          summaries(workspace.id)
            .order('created_at')
            .order('id')
            .range(from, to)
            .abortSignal(signal),
        signal,
      );
      return rows.map(mapCustomer);
    },
    enabled: Boolean(workspace || apiBaseUrl),
  });
}

export function useCustomer(id: string) {
  const workspace = useWorkspace();
  return useQuery({
    queryKey: customerKey(id),
    enabled: Boolean(id && (workspace || apiBaseUrl)),
    queryFn: async ({ signal }): Promise<Customer | null> => {
      if (workspace) return fetchCustomer(workspace.id, id, signal);
      const response = await fetch(
        apiBaseUrl + '/customers/' + encodeURIComponent(id),
        { signal, headers: { Accept: 'application/json' } },
      );
      if (response.status === 404) return null;
      if (!response.ok) throw new Error('Unable to load customer.');
      return response.json();
    },
  });
}
