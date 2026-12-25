import { delay, http, HttpResponse } from 'msw';

import type { Vehicle } from '@/entities/vehicle';

import { customers, getOwner } from './customerRecords';
import type { VehicleRecord } from './vehicleRecords';
import { records, saveRecords, validRecord } from './vehicleRecords';
import { getWorkOrders } from './workOrders';

function scenario() {
  return new URLSearchParams(window.location.search).get('mock');
}
function failure(status: number, message: string) {
  return HttpResponse.json({ message }, { status });
}

function profile(record: VehicleRecord): Vehicle {
  const orders = getWorkOrders(record.id);
  const completed = orders.filter((order) => order.status === 'completed');
  const active = orders.some((order) =>
    ['inProgress', 'awaitingParts', 'qualityCheck'].includes(order.status),
  );
  const booked = orders.some((order) =>
    ['pending', 'scheduled'].includes(order.status),
  );
  const { archived, ...fields } = record;
  return {
    ...fields,
    owner: getOwner(record.ownerId)!,
    status: archived
      ? 'archived'
      : active
        ? 'inService'
        : booked
          ? 'booked'
          : 'ready',
    orderCount: orders.length,
    lastService:
      completed
        .map((order) => order.startDate)
        .sort()
        .at(-1) ?? null,
    repairCosts:
      completed.reduce(
        (sum, order) => sum + Math.round(order.totalCost * 100),
        0,
      ) / 100,
  };
}

const normalizePlate = (plate: string) =>
  plate.toUpperCase().replace(/[\s-]/g, '');

async function save(request: Request, id?: string) {
  await delay(250);
  if (scenario() === 'save-error')
    return failure(503, 'Unable to save vehicle. Please try again.');
  const current = id ? records.get(id) : undefined;
  if (id && !current) return failure(404, 'Vehicle not found.');
  const input = await request.json().catch(() => null);
  if (!input || typeof input !== 'object' || Array.isArray(input))
    return failure(400, 'Invalid vehicle data.');
  const vehicle = {
    archived: false,
    ...current,
    ...input,
    id: id ?? 'V-' + crypto.randomUUID(),
  };
  if (
    !validRecord(vehicle) ||
    !normalizePlate(vehicle.registration) ||
    (current && vehicle.ownerId !== current.ownerId)
  )
    return failure(422, 'Check the vehicle details.');
  for (const existing of records.values()) {
    if (existing.id === id) continue;
    if (existing.vin.toUpperCase() === vehicle.vin.toUpperCase())
      return failure(409, 'This VIN is already registered.');
    if (
      normalizePlate(existing.registration) ===
      normalizePlate(vehicle.registration)
    )
      return failure(409, 'This registration plate is already in use.');
  }
  records.set(vehicle.id, vehicle);
  saveRecords();
  return HttpResponse.json(profile(vehicle), { status: current ? 200 : 201 });
}

export const vehicleHandlers = [
  http.get('/api/vehicle-owners', () =>
    HttpResponse.json(Array.from(customers.keys(), getOwner)),
  ),
  http.get('/api/vehicles', async () => {
    await delay(250);
    if (scenario() === 'error') return failure(503, 'Unable to load vehicles.');
    return HttpResponse.json(
      scenario() === 'empty' ? [] : Array.from(records.values(), profile),
    );
  }),
  http.get('/api/vehicles/:id', async ({ params }) => {
    await delay(200);
    if (scenario() === 'error') return failure(503, 'Unable to load vehicle.');
    const record = records.get(String(params.id));
    if (!record || scenario() === 'empty')
      return failure(404, 'Vehicle not found.');
    return HttpResponse.json(profile(record));
  }),
  http.post('/api/vehicles', ({ request }) => save(request)),
  http.patch('/api/vehicles/:id', ({ request, params }) =>
    save(request, String(params.id)),
  ),
  http.delete('/api/vehicles/:id', async ({ params }) => {
    await delay(200);
    const id = String(params.id);
    if (scenario() === 'save-error')
      return failure(503, 'Unable to delete vehicle.');
    if (getWorkOrders(id).length)
      return failure(409, 'Vehicles with work orders can only be archived.');
    if (!records.delete(id)) return failure(404, 'Vehicle not found.');
    saveRecords();
    return new HttpResponse(null, { status: 204 });
  }),
];
