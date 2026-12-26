import { useMutation, useQueryClient } from '@tanstack/react-query';

import type {
  WorkOrderDetails,
  WorkOrderListItem,
  WorkOrderUpdate,
} from '@/entities/work-order';
import { toOrderStatus, workOrderKey } from '@/entities/work-order';
import type { Json } from '@/shared/api/database.types';
import { getSupabase, requiredValue } from '@/shared/api/supabase';
import { apiBaseUrl } from '@/shared/config/api';
import { useWorkspace } from '@/shared/model/workspace';

type Edit = { order: WorkOrderDetails; changes: WorkOrderUpdate };

function databaseChanges({ order, changes }: Edit) {
  const patch: Record<string, Json> = {};
  if (changes.service !== undefined) patch.service = changes.service;
  if (changes.priority !== undefined) patch.priority = changes.priority;
  if (changes.description !== undefined)
    patch.description = changes.description;
  if (changes.mechanicId !== undefined) patch.mechanic_id = changes.mechanicId;
  if (changes.status !== undefined)
    patch.status = toOrderStatus(changes.status);
  if (changes.startDate !== undefined) patch.start_date = changes.startDate;
  if (changes.deadline !== undefined) patch.deadline = changes.deadline;
  if (changes.note !== undefined) patch.note = changes.note;

  // The RPC replaces both collections together. Keep the untouched collection
  // when the user adds a single service or part.
  const items = (value: WorkOrderDetails | WorkOrderUpdate) =>
    (['services', 'parts'] as const).flatMap((key) =>
      (value[key] ?? order[key]).map((line) => ({
        kind: key === 'services' ? 'service' : 'part',
        name: line.name,
        quantity: line.quantity,
        unit_price: line.unitPrice,
      })),
    );
  if (changes.services || changes.parts) {
    const next = items(changes);
    if (JSON.stringify(next) !== JSON.stringify(items(order)))
      patch.items = next;
  }
  return patch;
}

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
  const workspace = useWorkspace();
  return useMutation({
    mutationFn: async (edit: Edit) => {
      if (!workspace) return updateOrder(id, edit.changes);
      const { error } = await getSupabase().rpc('update_work_order', {
        p_workshop_id: workspace.id,
        p_order_id: id,
        p_version: requiredValue(edit.order.version),
        p_changes: databaseChanges(edit),
      });
      if (error?.code === '40001') {
        throw new Error(
          'This order has changed. Close this dialog and reopen it to edit the latest version.',
        );
      }
      if (error?.code === '42501')
        throw new Error('You cannot make this change to this order.');
      if (error?.code === '22023') throw new Error(error.message);
      if (error)
        throw new Error(
          'Couldn’t save changes. Check the order details and try again.',
        );
      return null;
    },
    onError: () => client.invalidateQueries({ queryKey: workOrderKey(id) }),
    onSuccess: async (updated) => {
      if (updated) {
        await client.cancelQueries({ queryKey: ['work-orders'] });
        client.setQueryData(workOrderKey(updated.id), updated);
        client.setQueryData<WorkOrderListItem[]>(['work-orders'], (orders) =>
          orders?.map((order) => (order.id === updated.id ? updated : order)),
        );
      }
      await Promise.all(
        [
          ['dashboard'],
          ['vehicles'],
          ['customers'],
          ['employees'],
          updated ? ['work-orders', 'employee'] : ['work-orders'],
        ].map((queryKey) => client.invalidateQueries({ queryKey })),
      );
    },
  });
}
