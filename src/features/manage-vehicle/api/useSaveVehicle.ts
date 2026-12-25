import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { Vehicle, VehicleFields } from '@/entities/vehicle';
import { vehicleKey, vehiclesKey } from '@/entities/vehicle';
import { apiBaseUrl } from '@/shared/config/api';

type Changes = Partial<VehicleFields> & { archived?: boolean };

export function useSaveVehicle(id?: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (changes: Changes | null): Promise<Vehicle | null> => {
      if (!apiBaseUrl) throw new Error('Vehicle data is unavailable.');
      const response = await fetch(
        apiBaseUrl + '/vehicles' + (id ? '/' + encodeURIComponent(id) : ''),
        {
          method: changes === null ? 'DELETE' : id ? 'PATCH' : 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: changes === null ? undefined : JSON.stringify(changes),
        },
      );
      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(
          error?.message || 'Unable to save vehicle. Please try again.',
        );
      }
      return changes === null ? null : response.json();
    },
    onSuccess: async (vehicle) => {
      if (vehicle) client.setQueryData(vehicleKey(vehicle.id), vehicle);
      else if (id) client.removeQueries({ queryKey: vehicleKey(id) });
      await Promise.all(
        [vehiclesKey, ['customers'], ['work-orders'], ['dashboard']].map(
          (queryKey) => client.invalidateQueries({ queryKey }),
        ),
      );
    },
  });
}
