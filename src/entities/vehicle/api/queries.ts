import { useQuery } from '@tanstack/react-query';

import { getJson } from '@/shared/api/getJson';
import { apiBaseUrl } from '@/shared/config/api';

import type { Vehicle } from '../model/vehicle';

export const vehiclesKey = ['vehicles'] as const;
export const vehicleKey = (id: string) =>
  [...vehiclesKey, 'detail', id] as const;

export function useVehicles() {
  return useQuery({
    queryKey: vehiclesKey,
    queryFn: ({ signal }) => getJson<Vehicle[]>('/vehicles', signal),
    enabled: Boolean(apiBaseUrl),
  });
}

export function useVehicle(id: string) {
  return useQuery({
    queryKey: vehicleKey(id),
    enabled: Boolean(id && apiBaseUrl),
    queryFn: async ({ signal }): Promise<Vehicle | null> => {
      const response = await fetch(
        apiBaseUrl + '/vehicles/' + encodeURIComponent(id),
        { signal, headers: { Accept: 'application/json' } },
      );
      if (response.status === 404) return null;
      if (!response.ok) throw new Error('Unable to load vehicle.');
      return response.json();
    },
  });
}
