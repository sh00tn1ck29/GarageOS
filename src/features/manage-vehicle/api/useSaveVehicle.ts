import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { Vehicle, VehicleFields } from '@/entities/vehicle';
import { fetchVehicle, vehicleKey, vehiclesKey } from '@/entities/vehicle';
import type { TablesUpdate } from '@/shared/api/database.types';
import { getSupabase } from '@/shared/api/supabase';
import { apiBaseUrl } from '@/shared/config/api';
import { useCanManage, useWorkspace } from '@/shared/model/workspace';

type Changes =
  VehicleFields | Pick<VehicleFields, 'notes'> | { archived: boolean };

const fuels = {
  Petrol: 'petrol',
  Diesel: 'diesel',
  Hybrid: 'hybrid',
  Electric: 'electric',
  LPG: 'lpg',
} as const;

function vehicleFields(values: VehicleFields) {
  return {
    make: values.make.trim(),
    model: values.model.trim(),
    registration: values.registration.trim().toUpperCase(),
    vin: values.vin.trim().toUpperCase(),
    year: values.year,
    engine: values.engine.trim(),
    fuel: fuels[values.fuel],
    transmission: values.transmission === 'Automatic' ? 'automatic' : 'manual',
    mileage_km: values.mileage,
    notes: values.notes.trim() || null,
  } satisfies TablesUpdate<'vehicles'>;
}

function saveRequest(
  workshopId: string,
  id: string | undefined,
  changes: Changes | null,
) {
  const table = getSupabase().from('vehicles');
  if (!id) {
    if (!changes || !('ownerId' in changes))
      throw new Error('Enter the vehicle details.');
    return table.insert({
      workshop_id: workshopId,
      owner_id: changes.ownerId,
      ...vehicleFields(changes),
    });
  }
  const request = !changes
    ? table.delete()
    : table.update(
        'archived' in changes
          ? { archived_at: changes.archived ? new Date().toISOString() : null }
          : 'ownerId' in changes
            ? vehicleFields(changes)
            : { notes: changes.notes.trim() || null },
      );
  return request.eq('workshop_id', workshopId).eq('id', id);
}

async function saveVehicle(
  workshopId: string,
  id: string | undefined,
  changes: Changes | null,
) {
  const { data, error } = await saveRequest(workshopId, id, changes)
    .select('id')
    .single();
  if (error?.code === '23505')
    throw new Error(
      error.message.includes('registration')
        ? 'This registration plate is already in use.'
        : 'This VIN is already registered.',
    );
  if (error?.code === '23503')
    throw new Error(
      changes
        ? 'Choose an existing customer as owner.'
        : 'Vehicles with work orders can only be archived.',
    );
  if (error || !data)
    throw new Error('Unable to save vehicle. Check the details and try again.');
  if (!changes) return null;
  const vehicle = await fetchVehicle(workshopId, data.id);
  if (!vehicle) throw new Error('Unable to reload the saved vehicle.');
  return vehicle;
}

export function useSaveVehicle(id?: string) {
  const client = useQueryClient();
  const workspace = useWorkspace();
  const canManage = useCanManage();
  return useMutation({
    mutationFn: async (changes: Changes | null): Promise<Vehicle | null> => {
      if (!canManage) throw new Error('Vehicle records are read-only.');
      if (workspace) return saveVehicle(workspace.id, id, changes);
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
