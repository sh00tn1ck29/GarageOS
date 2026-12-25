import { useQuery } from '@tanstack/react-query';

import { apiBaseUrl } from '@/shared/config/api';

import type { WorkOrderDetails } from '../model/types';

export const workOrderKey = (id: string) =>
  ['work-orders', 'detail', id] as const;

export function useWorkOrder(id: string) {
  return useQuery({
    queryKey: workOrderKey(id),
    enabled: Boolean(apiBaseUrl && id),
    queryFn: async ({ signal }): Promise<WorkOrderDetails | null> => {
      const response = await fetch(
        apiBaseUrl + '/work-orders/' + encodeURIComponent(id),
        {
          headers: { Accept: 'application/json' },
          signal,
        },
      );
      if (response.status === 404) return null;
      if (!response.ok) throw new Error('Unable to load work order.');
      return response.json();
    },
  });
}
