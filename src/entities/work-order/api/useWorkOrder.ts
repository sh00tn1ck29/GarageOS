import { useQuery } from '@tanstack/react-query';

import { getJson } from '@/shared/api/getJson';
import { fetchAll, getSupabase } from '@/shared/api/supabase';
import { apiBaseUrl } from '@/shared/config/api';
import { useWorkspace } from '@/shared/model/workspace';

import type { WorkOrderDetails, WorkOrderListItem } from '../model/types';
import { orderDetails, orderListColumns, orderListItem } from './mapper';

type ListFilter = {
  customerId?: string;
  vehicleId?: string;
  employeeId?: string;
};

export function useOrderList(filter: ListFilter = {}, enabled = true) {
  const workspace = useWorkspace();
  return useQuery({
    queryKey: ['work-orders', 'list', filter],
    enabled: enabled && Boolean(workspace || apiBaseUrl),
    queryFn: async ({ signal }) => {
      if (!workspace) {
        const search = new URLSearchParams(filter).toString();
        return getJson<WorkOrderListItem[]>(
          '/work-orders' + (search ? '?' + search : ''),
          signal,
        );
      }
      const rows = await fetchAll((from, to) => {
        let query = getSupabase()
          .from('work_order_list')
          .select(orderListColumns)
          .eq('workshop_id', workspace.id);
        if (filter.customerId)
          query = query.eq('customer_id', filter.customerId);
        if (filter.vehicleId) query = query.eq('vehicle_id', filter.vehicleId);
        if (filter.employeeId)
          query = query.eq('mechanic_id', filter.employeeId);
        return query
          .order('created_at', { ascending: false })
          .order('id')
          .range(from, to)
          .abortSignal(signal);
      }, signal);
      return rows.map(orderListItem);
    },
  });
}

export const workOrderKey = (id: string) =>
  ['work-orders', 'detail', id] as const;

export function useWorkOrder(id: string) {
  const workspace = useWorkspace();
  return useQuery({
    queryKey: workOrderKey(id),
    enabled: Boolean((workspace || apiBaseUrl) && id),
    queryFn: async ({ signal }): Promise<WorkOrderDetails | null> => {
      if (workspace) {
        const { data, error } = await getSupabase()
          .rpc('get_work_order_details', {
            p_workshop_id: workspace.id,
            p_order_id: id,
          })
          .abortSignal(signal);
        if (error?.code === '22P02') return null;
        if (error) throw error;
        return data == null ? null : orderDetails(data);
      }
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
