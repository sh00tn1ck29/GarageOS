import { delay, http, HttpResponse } from 'msw';

import type { Employee, EmployeeRecord } from '@/entities/employee';
import type { WorkOrderListItem } from '@/entities/work-order';
import { isActiveOrder } from '@/entities/work-order';

import { employees, saveEmployee, validEmployee } from './employeeRecords';
import { getWorkOrders } from './workOrders';

function scenario() {
  return new URLSearchParams(window.location.search).get('mock');
}
function failure(status: number, message: string) {
  return HttpResponse.json({ message }, { status });
}

function profile(row: EmployeeRecord, orders: WorkOrderListItem[]): Employee {
  let activeCount = 0;
  let completedCount = 0;
  for (const order of orders) {
    if (order.mechanicId !== row.id) continue;
    if (order.status === 'completed') completedCount++;
    else if (isActiveOrder(order.status)) activeCount++;
  }
  return { ...row, activeCount, completedCount };
}

const fields = new Set([
  'firstName',
  'lastName',
  'specialization',
  'phone',
  'email',
  'availability',
]);

async function save(request: Request, id?: string) {
  await delay(250);
  if (scenario() === 'save-error')
    return failure(503, 'Unable to save employee. Please try again.');
  const current = id ? employees.get(id) : undefined;
  if (id && !current) return failure(404, 'Employee not found.');
  const body: unknown = await request.json().catch(() => null);
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    !Object.keys(body).length ||
    Object.keys(body).some((key) => !fields.has(key))
  )
    return failure(400, 'Invalid employee data.');
  const values = Object.fromEntries(
    Object.entries(body).map(([field, value]) => [
      field,
      typeof value === 'string' ? value.trim() : value,
    ]),
  );
  const row = { ...current, ...values, id: id ?? 'EMP-' + crypto.randomUUID() };
  if (!validEmployee(row)) return failure(422, 'Check the employee details.');
  for (const other of employees.values()) {
    if (
      other.id !== id &&
      other.email.trim().toLowerCase() === row.email.toLowerCase()
    )
      return failure(409, 'This email address is already in use.');
  }
  saveEmployee(row);
  return HttpResponse.json(profile(row, getWorkOrders()), {
    status: current ? 200 : 201,
  });
}

export const employeeHandlers = [
  http.get('/api/employees', async () => {
    await delay(200);
    if (scenario() === 'error')
      return failure(503, 'Unable to load employees.');
    const orders = getWorkOrders();
    return HttpResponse.json(
      scenario() === 'empty'
        ? []
        : Array.from(employees.values(), (row) => profile(row, orders)),
    );
  }),
  http.get('/api/employees/:id', async ({ params }) => {
    await delay(200);
    if (scenario() === 'error') return failure(503, 'Unable to load employee.');
    const row = employees.get(String(params.id));
    if (!row || scenario() === 'empty')
      return failure(404, 'Employee not found.');
    return HttpResponse.json(profile(row, getWorkOrders()));
  }),
  http.post('/api/employees', ({ request }) => save(request)),
  http.patch('/api/employees/:id', ({ request, params }) =>
    save(request, String(params.id)),
  ),
];
