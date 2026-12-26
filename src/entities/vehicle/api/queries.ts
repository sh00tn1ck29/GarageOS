import { useQuery } from '@tanstack/react-query';

import type { Tables } from '@/shared/api/database.types';
import { getJson } from '@/shared/api/getJson';
import { fetchAll, getSupabase, requiredValue } from '@/shared/api/supabase';
import { apiBaseUrl } from '@/shared/config/api';
import { useWorkspace } from '@/shared/model/workspace';

import type { Vehicle } from '../model/vehicle';

export const vehiclesKey = ['vehicles'] as const;
export const vehicleKey = (id: string) =>
  [...vehiclesKey, 'detail', id] as const;

const fuels = {
  petrol: 'Petrol',
  diesel: 'Diesel',
  hybrid: 'Hybrid',
  electric: 'Electric',
  lpg: 'LPG',
} as const;

function mapVehicle(row: Tables<'vehicle_summary'>): Vehicle {
  const { owner, status } = row;
  if (
    !owner ||
    typeof owner !== 'object' ||
    Array.isArray(owner) ||
    typeof owner.id !== 'string' ||
    owner.id !== row.owner_id ||
    typeof owner.name !== 'string' ||
    typeof owner.phone !== 'string'
  )
    throw new Error('Invalid vehicle owner.');
  if (
    status !== 'in_service' &&
    status !== 'ready' &&
    status !== 'archived' &&
    status !== 'booked'
  )
    throw new Error('Invalid vehicle status.');
  return {
    id: requiredValue(row.id),
    ownerId: owner.id,
    owner: { id: owner.id, name: owner.name, phone: owner.phone },
    make: requiredValue(row.make),
    model: requiredValue(row.model),
    year: requiredValue(row.year),
    engine: requiredValue(row.engine),
    registration: requiredValue(row.registration),
    vin: requiredValue(row.vin),
    fuel: fuels[requiredValue(row.fuel)],
    transmission:
      requiredValue(row.transmission) === 'automatic' ? 'Automatic' : 'Manual',
    mileage: requiredValue(row.mileage_km),
    notes: row.notes ?? '',
    status: status === 'in_service' ? 'inService' : status,
    lastService: row.last_service,
    repairCosts: requiredValue(row.repair_costs),
    orderCount: requiredValue(row.order_count),
  };
}

function summaries(workshopId: string) {
  return getSupabase()
    .from('vehicle_summary')
    .select()
    .eq('workshop_id', workshopId);
}

export async function fetchVehicle(
  workshopId: string,
  id: string,
  signal?: AbortSignal,
) {
  const query = summaries(workshopId).eq('id', id);
  if (signal) query.abortSignal(signal);
  const { data, error } = await query.maybeSingle();
  if (error?.code === '22P02') return null;
  if (error) throw new Error('Unable to load vehicle.');
  return data ? mapVehicle(data) : null;
}

export function useVehicles() {
  const workspace = useWorkspace();
  return useQuery({
    queryKey: vehiclesKey,
    queryFn: async ({ signal }) => {
      if (!workspace) return getJson<Vehicle[]>('/vehicles', signal);
      const rows = await fetchAll(
        (from, to) =>
          summaries(workspace.id)
            .order('created_at')
            .order('id')
            .range(from, to)
            .abortSignal(signal),
        signal,
      );
      return rows.map(mapVehicle);
    },
    enabled: Boolean(workspace || apiBaseUrl),
  });
}

export function useVehicle(id: string) {
  const workspace = useWorkspace();
  return useQuery({
    queryKey: vehicleKey(id),
    enabled: Boolean(id && (workspace || apiBaseUrl)),
    queryFn: async ({ signal }): Promise<Vehicle | null> => {
      if (workspace) return fetchVehicle(workspace.id, id, signal);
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
