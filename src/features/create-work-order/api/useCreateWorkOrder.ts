import {
  useIsMutating,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { useRef } from 'react';

import { getSupabase, requiredValue } from '@/shared/api/supabase';

import type { WorkOrderFormValues } from '../model/types';

const mutationKey = ['work-orders', 'create'];

export function useCreatingOrder() {
  return useIsMutating({ mutationKey }) > 0;
}

export function useCreateWorkOrder() {
  const client = useQueryClient();
  const lastRequest = useRef<{ payload: string; key: string } | null>(null);

  return useMutation({
    mutationKey,
    // Let an offline request fail visibly instead of queuing an unseen order.
    networkMode: 'always',
    mutationFn: async ({
      workshopId,
      values,
    }: {
      workshopId: string;
      values: WorkOrderFormValues;
    }) => {
      const payload = {
        customer_id: values.customerId,
        vehicle_id: values.vehicleId,
        mechanic_id: values.assignedTo || null,
        service: values.title,
        description: values.description,
        priority: values.priority,
        mileage_at_intake_km: values.mileage ? Number(values.mileage) : null,
        deadline: values.dueDate || null,
        ...(values.scheduledDate && {
          start_date: values.scheduledDate,
          status: 'scheduled',
        }),
        ...(values.notes && { note: values.notes }),
      };
      // Reuse the key when a response was lost and the same order is retried.
      const request = JSON.stringify([workshopId, payload]);
      if (lastRequest.current?.payload !== request) {
        lastRequest.current = { payload: request, key: crypto.randomUUID() };
      }
      const { data, error } = await getSupabase().rpc('create_work_order', {
        p_workshop_id: workshopId,
        p_data: payload,
        p_idempotency_key: lastRequest.current.key,
      });
      if (error) {
        if (error.code === '42501')
          throw new Error('You do not have permission to create work orders.');
        if (error.code === '22023')
          throw new Error(
            'Check the customer, vehicle and assigned technician before trying again.',
          );
        if (error.code === '23514')
          throw new Error(
            'Check the mileage and dates. Without a scheduled date, the order starts today.',
          );
        throw new Error(
          'Unable to save the work order. Check your connection and try again.',
        );
      }
      return requiredValue(data);
    },
    onSuccess: () => {
      for (const key of [
        'work-orders',
        'customers',
        'vehicles',
        'employees',
        'dashboard',
      ]) {
        void client.invalidateQueries({ queryKey: [key] });
      }
    },
  });
}
