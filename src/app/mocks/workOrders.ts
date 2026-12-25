import { delay, http, HttpResponse } from 'msw';

import { employeeName } from '@/entities/employee';
import type {
  WorkOrderDetails,
  WorkOrderListItem,
  WorkOrderStatusKey,
} from '@/entities/work-order';
import {
  orderCosts,
  validPrice,
  workOrderStatuses,
} from '@/entities/work-order';
import { demoStorageKeys } from '@/shared/config/storage';
import { calendarDate } from '@/shared/lib/calendarDate';

import { getOwner } from './customerRecords';
import { employees, initialTeam, legacyMechanicId } from './employeeRecords';
import { records } from './vehicleRecords';
import { orderVehicles as vehicles } from './vehicleSeeds';

const services = [
  ['Engine diagnostics', 220],
  ['Brake replacement', 968],
  ['Oil replacement', 823],
  ['Clutch replacement', 450],
  ['Wheel alignment', 961],
  ['Air conditioning service', 2000],
  ['Suspension repair', 520],
  ['Battery replacement', 480],
  ['Tyre rotation', 120],
  ['Timing belt replacement', 1250],
  ['Coolant flush', 385],
] as const;

// Workshop assignments in order from WO-1050 to WO-1001.
const assignments: [employeeNumber: number, status: WorkOrderStatusKey][] = [
  [1, 'inProgress'],
  [2, 'completed'],
  [3, 'scheduled'],
  [4, 'awaitingParts'],
  [5, 'pending'],
  [6, 'qualityCheck'],
  [7, 'completed'],
  [1, 'cancelled'],
  [2, 'inProgress'],
  [2, 'completed'],
  // WO-1040 – WO-1031
  [4, 'scheduled'],
  [5, 'awaitingParts'],
  [6, 'pending'],
  [7, 'qualityCheck'],
  [7, 'completed'],
  [2, 'cancelled'],
  [3, 'inProgress'],
  [2, 'completed'],
  [5, 'scheduled'],
  [6, 'awaitingParts'],
  // WO-1030 – WO-1021
  [7, 'pending'],
  [1, 'qualityCheck'],
  [7, 'completed'],
  [3, 'cancelled'],
  [4, 'inProgress'],
  [2, 'completed'],
  [3, 'completed'],
  [4, 'completed'],
  [1, 'draft'],
  [6, 'completed'],
  // WO-1020 – WO-1011
  [7, 'completed'],
  [8, 'completed'],
  [1, 'completed'],
  [2, 'completed'],
  [3, 'completed'],
  [4, 'completed'],
  [2, 'pending'],
  [6, 'completed'],
  [7, 'completed'],
  [8, 'completed'],
  // WO-1010 – WO-1001
  [1, 'completed'],
  [2, 'completed'],
  [1, 'scheduled'],
  [4, 'completed'],
  [5, 'completed'],
  [6, 'completed'],
  [7, 'completed'],
  [8, 'completed'],
  [7, 'inProgress'],
  [2, 'completed'],
];

function createWorkOrders(today = new Date()): WorkOrderListItem[] {
  return assignments.map(([employeeNumber, status], index) => {
    const [vehicle, registration, customer] =
      vehicles[index % vehicles.length]!;
    const mechanic = initialTeam[employeeNumber - 1]!;
    const [service, totalCost] = services[index % services.length]!;
    const age =
      index < 26 ? index + Math.floor(index / 8) : 30 + (index - 26) * 2;
    return {
      id: 'WO-' + (1050 - index),
      customer,
      vehicle,
      registration,
      service,
      totalCost,
      status,
      mechanic: employeeName(mechanic),
      mechanicId: mechanic.id,
      startDate: calendarDate(today, -age),
      deadline: calendarDate(today, 2 - age),
    };
  });
}

const storageKey = demoStorageKeys.workOrders;

function createDetails(
  order: WorkOrderListItem,
  index: number,
): WorkOrderDetails {
  const vehicleIndex = index % vehicles.length;
  const customerIndex = vehicles.findIndex(
    (vehicle) => vehicle[2] === vehicles[vehicleIndex]![2],
  );
  const completedOn = order.status === 'completed' ? order.startDate : null;
  const initialStatus = order.status === 'draft' ? 'draft' : 'pending';
  const timeline: WorkOrderDetails['timeline'] = [
    { status: initialStatus, date: order.startDate },
  ];
  if (order.status !== initialStatus)
    timeline.push({ status: order.status, date: order.startDate });
  return {
    ...order,
    customerId: 'C-' + (100 + customerIndex),
    vehicleId: 'V-' + (100 + vehicleIndex),
    phone: '+48 000 240 ' + (310 + customerIndex),
    priority: index % 7 === 0 ? 'urgent' : index % 3 === 0 ? 'high' : 'normal',
    description:
      'Customer requested ' +
      order.service.toLowerCase() +
      '. Confirm the estimate before additional repairs.',
    completedOn,
    paymentDate: completedOn,
    services: [
      { name: order.service, quantity: 1, unitPrice: order.totalCost },
    ],
    parts: [],
    timeline,
    notes: [
      {
        text: 'Vehicle condition documented at check-in.',
        date: order.startDate,
      },
    ],
  };
}

const orders = createWorkOrders().map(createDetails);

function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const date = new Date(value);
  return (
    Number.isFinite(date.getTime()) && date.toISOString().startsWith(value)
  );
}

function isText(value: unknown) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isOrder(value: unknown): value is WorkOrderListItem {
  if (!value || typeof value !== 'object') return false;
  const order = value as Partial<WorkOrderListItem>;
  return (
    isText(order.id) &&
    isText(order.customer) &&
    isText(order.vehicle) &&
    isText(order.registration) &&
    isText(order.service) &&
    (order.mechanic === null || isText(order.mechanic)) &&
    (order.mechanicId == null || isText(order.mechanicId)) &&
    workOrderStatuses.some(({ key }) => key === order.status) &&
    typeof order.totalCost === 'number' &&
    validPrice(order.totalCost) &&
    isDate(order.startDate) &&
    (order.deadline === null ||
      (isDate(order.deadline) && order.deadline >= order.startDate))
  );
}

function isLines(value: unknown) {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        item &&
        isText(item.name) &&
        Number.isSafeInteger(item.quantity) &&
        item.quantity > 0 &&
        typeof item.unitPrice === 'number' &&
        validPrice(item.unitPrice),
    )
  );
}

function isDetails(value: WorkOrderListItem): value is WorkOrderDetails {
  const order = value as WorkOrderDetails;
  return (
    isLines(order.services) &&
    isLines(order.parts) &&
    typeof order.description === 'string' &&
    ['normal', 'high', 'urgent'].includes(order.priority) &&
    Array.isArray(order.notes) &&
    order.notes.every(
      (note) => note && isText(note.text) && isDate(note.date),
    ) &&
    Array.isArray(order.timeline) &&
    order.timeline.every(
      (entry) =>
        entry &&
        isDate(entry.date) &&
        workOrderStatuses.some(({ key }) => key === entry.status),
    ) &&
    (order.completedOn === null || isDate(order.completedOn)) &&
    (order.paymentDate === null || isDate(order.paymentDate)) &&
    isText(order.customerId) &&
    isText(order.vehicleId) &&
    isText(order.phone)
  );
}

function loadChanges() {
  const saved = new Map<string, WorkOrderDetails>();
  try {
    const data: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (Array.isArray(data)) {
      for (const row of data) {
        if (!isOrder(row)) continue;
        const index = orders.findIndex((order) => order.id === row.id);
        if (index < 0) continue;
        const mechanicId =
          row.mechanicId === undefined
            ? legacyMechanicId(row.mechanic)
            : row.mechanicId;
        const details = isDetails(row) ? row : createDetails(row, index);
        saved.set(row.id, { ...details, mechanicId });
      }
    }
  } catch {
    return saved;
  }
  return saved;
}

const changes = loadChanges();

function getOrder(id: unknown) {
  const order = orders.find((order) => order.id === id);
  if (!order) return undefined;
  const stored = changes.get(order.id) ?? order;
  const mechanic = stored.mechanicId
    ? employees.get(stored.mechanicId)
    : undefined;
  const current = mechanic
    ? { ...stored, mechanic: employeeName(mechanic) }
    : stored;
  const owner = getOwner(current.customerId);
  const vehicle = records.get(current.vehicleId);
  if (!vehicle) return current;
  return {
    ...current,
    customer:
      owner && current.customer === order.customer
        ? owner.name
        : current.customer,
    phone: owner?.phone ?? current.phone,
    vehicle:
      current.vehicle === order.vehicle
        ? vehicle.make + ' ' + vehicle.model
        : current.vehicle,
    registration:
      current.registration === order.registration
        ? vehicle.registration
        : current.registration,
  };
}

export function getWorkOrders(
  vehicleId?: string,
  customerId?: string,
): WorkOrderListItem[] {
  return orders
    .filter(
      (order) =>
        (!vehicleId || order.vehicleId === vehicleId) &&
        (!customerId || order.customerId === customerId),
    )
    .map((order) => {
      const {
        id,
        customer,
        vehicle,
        registration,
        service,
        totalCost,
        status,
        mechanic,
        mechanicId,
        startDate,
        deadline,
      } = getOrder(order.id)!;
      return {
        id,
        customer,
        vehicle,
        registration,
        service,
        totalCost,
        status,
        mechanic,
        mechanicId,
        startDate,
        deadline,
      };
    });
}

function scenario() {
  return new URLSearchParams(window.location.search).get('mock');
}

const editable = new Set([
  'customer',
  'vehicle',
  'registration',
  'service',
  'mechanicId',
  'startDate',
  'deadline',
  'status',
  'priority',
  'description',
  'services',
  'parts',
  'note',
  'totalCost',
]);

function updateOrder(order: WorkOrderDetails, patch: Record<string, unknown>) {
  const { note, ...fields } = patch;
  const updated = { ...order, ...fields };
  if ('mechanicId' in fields) {
    if (fields.mechanicId === null) updated.mechanic = null;
    else {
      if (typeof fields.mechanicId !== 'string') return null;
      const employee = employees.get(fields.mechanicId);
      if (!employee) return null;
      updated.mechanic = employeeName(employee);
    }
  }
  if (!isOrder(updated) || !isDetails(updated)) return null;
  if ('totalCost' in fields) {
    if (
      updated.services.length !== 1 ||
      updated.services[0]?.quantity !== 1 ||
      updated.parts.length
    )
      return null;
    updated.services = [
      { name: updated.service, quantity: 1, unitPrice: updated.totalCost },
    ];
  }
  updated.totalCost = orderCosts(updated.services, updated.parts).total;
  if (!validPrice(updated.totalCost)) return null;
  const date = calendarDate(new Date());
  if (note !== undefined) {
    if (typeof note !== 'string' || !note.trim()) return null;
    updated.notes = [...order.notes, { text: note.trim(), date }];
  }
  if (updated.status !== order.status) {
    updated.timeline = [...order.timeline, { status: updated.status, date }];
    updated.completedOn = updated.status === 'completed' ? date : null;
  }
  return updated;
}

export const workOrderHandlers = [
  http.get('/api/work-orders', async ({ request }) => {
    const params = new URL(request.url).searchParams;
    const vehicleId = params.get('vehicleId') ?? undefined;
    const customerId = params.get('customerId') ?? undefined;
    const employeeId = params.get('employeeId');
    await delay(350);
    if (scenario() === 'error') return new HttpResponse(null, { status: 503 });
    return HttpResponse.json(
      scenario() === 'empty'
        ? []
        : getWorkOrders(vehicleId, customerId).filter(
            (order) => !employeeId || order.mechanicId === employeeId,
          ),
    );
  }),
  http.get('/api/work-orders/:id', async ({ params }) => {
    await delay(250);
    if (scenario() === 'error') return new HttpResponse(null, { status: 503 });
    const order = getOrder(params.id);
    if (!order || scenario() === 'empty')
      return new HttpResponse(null, { status: 404 });
    return HttpResponse.json(order);
  }),
  http.patch('/api/work-orders/:id', async ({ request, params }) => {
    await delay(300);
    if (scenario() === 'error' || scenario() === 'save-error')
      return new HttpResponse(null, { status: 503 });
    const order = getOrder(params.id);
    if (!order || scenario() === 'empty')
      return new HttpResponse(null, { status: 404 });
    const patch = await request.json().catch(() => null);
    if (
      !patch ||
      typeof patch !== 'object' ||
      Array.isArray(patch) ||
      !Object.keys(patch).length ||
      Object.keys(patch).some((key) => !editable.has(key))
    )
      return new HttpResponse(null, { status: 400 });
    const updated = updateOrder(order, patch);
    if (!updated) return new HttpResponse(null, { status: 422 });
    const previous =
      changes.get(order.id) ?? orders.find((item) => item.id === order.id)!;
    changes.set(order.id, {
      ...updated,
      customer:
        updated.customer === order.customer
          ? previous.customer
          : updated.customer,
      vehicle:
        updated.vehicle === order.vehicle ? previous.vehicle : updated.vehicle,
      registration:
        updated.registration === order.registration
          ? previous.registration
          : updated.registration,
    });
    try {
      localStorage.setItem(storageKey, JSON.stringify([...changes.values()]));
    } catch {
      return HttpResponse.json(updated);
    }
    return HttpResponse.json(updated);
  }),
];
