import { delay, http, HttpResponse } from 'msw';

import type {
  WorkOrderListItem,
  WorkOrderStatusKey,
} from '@/entities/work-order';
import { calendarDate } from '@/shared/lib/calendarDate';

const vehicles = [
  ['Honda Civic', 'WA 46021', 'Jakub Kowalski'],
  ['Volkswagen Passat', 'WPI 46428', 'Maria Jankowska'],
  ['BMW 320i', 'WPR 46835', 'Bartosz Nowicki'],
  ['Audi Q3', 'WX 47242', 'Hanna Dąbrowska'],
  ['Lexus NX 300h', 'WE 46354', 'Hanna Dąbrowska'],
  ['Honda Civic', 'WA 46761', 'Kamil Jabłoński'],
  ['Volkswagen Passat', 'WPI 47168', 'Julia Szymańska'],
  ['Škoda Octavia', 'WD 85139', 'Tomasz Adamczyk'],
  ['Toyota Corolla', 'WZ 36571', 'Ewa Wójcik'],
  ['Volvo XC60', 'WI 12867', 'Piotr Zieliński'],
  ['Mazda CX-5', 'WU 28014', 'Zofia Mazur'],
  ['Ford Focus', 'WE 37192', 'Adam Lewandowski'],
  ['Kia Sportage', 'WW 34721', 'Anna Nowak'],
] as const;

const mechanics = [
  'Wojciech Lis',
  'Daniel Czarnecki',
  'Marek Bielecki',
  'Filip Pawlak',
  'Norbert Górski',
  'Katarzyna Baran',
  'Sebastian Rutkowski',
];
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

const statuses: WorkOrderStatusKey[] = [
  'inProgress',
  'completed',
  'scheduled',
  'awaitingParts',
  'pending',
  'qualityCheck',
  'completed',
  'cancelled',
  'inProgress',
  'scheduled',
  'completed',
  'pending',
  'awaitingParts',
  'completed',
  'qualityCheck',
  'cancelled',
  'inProgress',
  'scheduled',
  'completed',
  'pending',
  'completed',
  'qualityCheck',
  'awaitingParts',
  'inProgress',
  'cancelled',
  'completed',
];

export function createWorkOrders(today = new Date()): WorkOrderListItem[] {
  return Array.from({ length: 50 }, (_, index) => {
    const [vehicle, registration, customer] =
      vehicles[index % vehicles.length]!;
    const [service, totalCost] = services[index % services.length]!;
    const status =
      index < statuses.length
        ? statuses[index]!
        : index % 8 === 0
          ? 'cancelled'
          : 'completed';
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
      mechanic: mechanics[index % mechanics.length] ?? null,
      startDate: calendarDate(today, -age),
      deadline: calendarDate(today, 2 - age),
    };
  });
}

export const workOrderHandlers = [
  http.get('/api/work-orders', async () => {
    const scenario = new URLSearchParams(window.location.search).get('mock');
    await delay(350);
    if (scenario === 'error') return new HttpResponse(null, { status: 503 });
    return HttpResponse.json(scenario === 'empty' ? [] : createWorkOrders());
  }),
];
