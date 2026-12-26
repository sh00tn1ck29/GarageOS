import { useQuery } from '@tanstack/react-query';

import type { VehicleOwner } from '@/entities/vehicle';
import { getJson } from '@/shared/api/getJson';
import { fetchAll, getSupabase } from '@/shared/api/supabase';
import { useWorkspace } from '@/shared/model/workspace';

export function useVehicleOwners(enabled: boolean) {
  const workspace = useWorkspace();
  return useQuery({
    queryKey: ['vehicle-owners'],
    enabled,
    queryFn: async ({ signal }): Promise<VehicleOwner[]> => {
      if (!workspace) return getJson<VehicleOwner[]>('/vehicle-owners', signal);
      const rows = await fetchAll(
        (from, to) =>
          getSupabase()
            .from('customers')
            .select('id,first_name,last_name,phone')
            .eq('workshop_id', workspace.id)
            .order('last_name')
            .order('first_name')
            .order('id')
            .range(from, to)
            .abortSignal(signal),
        signal,
      );
      return rows.map(({ id, first_name, last_name, phone }) => ({
        id,
        name: first_name + ' ' + last_name,
        phone,
      }));
    },
  });
}
