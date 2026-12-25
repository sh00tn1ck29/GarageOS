import { useMutation, useQueryClient } from '@tanstack/react-query';

import type {
  WorkOrderDetails,
  WorkOrderListItem,
  WorkOrderUpdate,
} from '@/entities/work-order';
import { workOrderKey } from '@/entities/work-order';
import { apiBaseUrl } from '@/shared/config/api';

async function updateOrder(
  id: string,
  changes: WorkOrderUpdate,
): Promise<WorkOrderDetails> {
  if (!apiBaseUrl) throw new Error('API base URL is missing.');
  const response = await fetch(
    apiBaseUrl + '/work-orders/' + encodeURIComponent(id),
    {
      method: 'PATCH',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(changes),
    },
  );
  if (!response.ok) throw new Error('Unable to update work order.');
  return response.json();
}

export function useUpdateWorkOrder(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (changes: WorkOrderUpdate) => updateOrder(id, changes),
    onSuccess: async (updated) => {
      await client.cancelQueries({ queryKey: ['work-orders'] });
      client.setQueryData(workOrderKey(updated.id), updated);
      client.setQueryData<WorkOrderListItem[]>(['work-orders'], (orders) =>
        orders?.map((order) => (order.id === updated.id ? updated : order)),
      );
      await Promise.all(
        [
          ['dashboard'],
          ['vehicles'],
          ['customers'],
          ['employees'],
          ['work-orders', 'employee'],
        ].map((queryKey) => client.invalidateQueries({ queryKey })),
      );
    },
  });
}
