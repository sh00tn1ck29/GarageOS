import { useQuery } from '@tanstack/react-query';

import type { WorkOrderListItem } from '@/entities/work-order';
import { getJson } from '@/shared/api/getJson';
import { apiBaseUrl } from '@/shared/config/api';

export function useWorkOrders() {
  return useQuery({
    queryKey: ['work-orders'],
    queryFn: ({ signal }) =>
      getJson<WorkOrderListItem[]>('/work-orders', signal),
    enabled: Boolean(apiBaseUrl),
  });
}
