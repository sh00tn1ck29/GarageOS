import { delay, http, HttpResponse } from 'msw';

import type { Customer, CustomerRecord } from '@/entities/customer';
import { isActiveOrder } from '@/entities/work-order';
import { calendarDate } from '@/shared/lib/calendarDate';

import {
  customerCode,
  customers,
  isCustomer,
  saveCustomers,
} from './customerRecords';
import { records } from './vehicleRecords';
import { getWorkOrders } from './workOrders';

function scenario() {
  return new URLSearchParams(window.location.search).get('mock');
}
function failure(status: number, message: string) {
  return HttpResponse.json({ message }, { status });
}
function profile(row: CustomerRecord): Customer {
  const orders = getWorkOrders(undefined, row.id);
  const completed = orders.filter((order) => order.status === 'completed');
  return {
    ...row,
    vehicleCount: [...records.values()].filter(
      (vehicle) => vehicle.ownerId === row.id,
    ).length,
    orderCount: orders.length,
    completedCount: completed.length,
    activeCount: orders.filter((order) => isActiveOrder(order.status)).length,
    totalSpending:
      completed.reduce(
        (sum, order) => sum + Math.round(order.totalCost * 100),
        0,
      ) / 100,
  };
}

const allowed = new Set([
  'firstName',
  'lastName',
  'phone',
  'email',
  'city',
  'address',
  'notes',
]);

async function save(request: Request, id?: string) {
  await delay(250);
  if (scenario() === 'save-error')
    return failure(503, 'Unable to save customer. Please try again.');
  const current = id ? customers.get(id) : undefined;
  if (id && !current) return failure(404, 'Customer not found.');
  const body: unknown = await request.json().catch(() => null);
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    !Object.keys(body).length ||
    Object.keys(body).some((key) => !allowed.has(key))
  )
    return failure(400, 'Invalid customer data.');
  const next =
    1 +
    Math.max(
      0,
      ...Array.from(customers.values(), (c) => Number(c.code.slice(4))),
    );
  const row = {
    ...current,
    ...body,
    id: current?.id ?? 'C-' + crypto.randomUUID(),
    code: current?.code ?? customerCode(next),
    registeredOn: current?.registeredOn ?? calendarDate(new Date()),
  };
  if (!isCustomer(row)) return failure(422, 'Check the customer details.');
  for (const other of customers.values()) {
    if (other.id === id) continue;
    if (row.email && row.email.toLowerCase() === other.email.toLowerCase())
      return failure(409, 'This email address is already in use.');
  }
  customers.set(row.id, row);
  saveCustomers();
  return HttpResponse.json(profile(row), { status: current ? 200 : 201 });
}

export const customerHandlers = [
  http.get('/api/customers', async () => {
    await delay(250);
    if (scenario() === 'error')
      return failure(503, 'Unable to load customers.');
    return HttpResponse.json(
      scenario() === 'empty' ? [] : Array.from(customers.values(), profile),
    );
  }),
  http.get('/api/customers/:id', async ({ params }) => {
    await delay(200);
    if (scenario() === 'error') return failure(503, 'Unable to load customer.');
    const row = customers.get(String(params.id));
    if (!row || scenario() === 'empty')
      return failure(404, 'Customer not found.');
    return HttpResponse.json(profile(row));
  }),
  http.post('/api/customers', ({ request }) => save(request)),
  http.patch('/api/customers/:id', ({ request, params }) =>
    save(request, String(params.id)),
  ),
  http.delete('/api/customers/:id', async ({ params }) => {
    await delay(200);
    if (scenario() === 'save-error')
      return failure(503, 'Unable to delete customer.');
    const row = customers.get(String(params.id));
    if (!row) return failure(404, 'Customer not found.');
    const { vehicleCount, orderCount } = profile(row);
    if (vehicleCount || orderCount)
      return failure(409, 'This customer has linked vehicles or work orders.');
    customers.delete(row.id);
    saveCustomers();
    return new HttpResponse(null, { status: 204 });
  }),
];
