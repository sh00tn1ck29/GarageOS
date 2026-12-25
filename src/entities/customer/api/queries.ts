import { useQuery } from '@tanstack/react-query';

import { getJson } from '@/shared/api/getJson';
import { apiBaseUrl } from '@/shared/config/api';

import type { Customer } from '../model/types';

export const customersKey = ['customers'] as const;
export const customerKey = (id: string) =>
  [...customersKey, 'detail', id] as const;

export function useCustomers() {
  return useQuery({
    queryKey: customersKey,
    queryFn: ({ signal }) => getJson<Customer[]>('/customers', signal),
    enabled: Boolean(apiBaseUrl),
  });
}

export function useCustomer(id: string) {
  return useQuery({
    queryKey: customerKey(id),
    enabled: Boolean(id && apiBaseUrl),
    queryFn: async ({ signal }): Promise<Customer | null> => {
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
