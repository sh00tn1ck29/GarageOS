import { delay, http, HttpResponse } from 'msw';

import { calendarDate } from '@/shared/lib/calendarDate';
import type { DailyRevenue } from '@/widgets/revenue-chart';
import type { WorkOrderStatusCounts } from '@/widgets/work-order-status';
import type { WorkshopStatisticsData } from '@/widgets/workshop-statistics';

import { recentWorkOrders } from './recentWorkOrders';

function getScenario() {
  return new URLSearchParams(window.location.search).get('mock');
}

function dailyRevenue(date: Date) {
  const amounts = [0, 1860, 2450, 1920, 2860, 3300, 1540];
  const base = amounts[date.getDay()] ?? 0;
  const day =
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
  return base === 0 ? 0 : base + ((day * 317) % 870) - 350;
}

function createRevenue(): DailyRevenue[] {
  const today = new Date();
  return Array.from({ length: 90 }, (_, index) => {
    const date = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - 89 + index,
    );
    return {
      date: calendarDate(date),
      revenue: dailyRevenue(date),
    };
  });
}

function orderCounts(url: string, empty: boolean): WorkOrderStatusCounts {
  const params = new URL(url).searchParams;
  const from = Date.parse(params.get('from') ?? '');
  const to = Date.parse(params.get('to') ?? '');
  const days = (to - from) / 86_400_000 + 1;
  if (empty) {
    return {
      inProgress: 0,
      completed: 0,
      scheduled: 0,
      awaitingParts: 0,
      pending: 0,
      qualityCheck: 0,
      cancelled: 0,
    };
  }
  if (days === 7) {
    return {
      inProgress: 2,
      completed: 2,
      scheduled: 1,
      awaitingParts: 1,
      pending: 1,
      qualityCheck: 1,
      cancelled: 0,
    };
  }
  if (days === 90) {
    return {
      inProgress: 6,
      completed: 42,
      scheduled: 5,
      awaitingParts: 4,
      pending: 6,
      qualityCheck: 4,
      cancelled: 8,
    };
  }
  return {
    inProgress: 4,
    completed: 7,
    scheduled: 3,
    awaitingParts: 3,
    pending: 3,
    qualityCheck: 3,
    cancelled: 3,
  };
}

export const dashboardHandlers = [
  http.get('/api/dashboard/recent-work-orders', async () => {
    const scenario = getScenario();
    await delay(350);
    if (scenario === 'error') return new HttpResponse(null, { status: 503 });
    return HttpResponse.json(scenario === 'empty' ? [] : recentWorkOrders);
  }),
  http.get('/api/dashboard/work-order-status', async ({ request }) => {
    const scenario = getScenario();
    await delay(350);
    if (scenario === 'error') return new HttpResponse(null, { status: 503 });
    return HttpResponse.json(orderCounts(request.url, scenario === 'empty'));
  }),
  http.get('/api/dashboard/statistics', async ({ request }) => {
    const scenario = getScenario();
    await delay(350);
    if (scenario === 'error') return new HttpResponse(null, { status: 503 });

    const empty = scenario === 'empty';
    const counts = orderCounts(request.url, empty);
    const active =
      counts.inProgress +
      counts.scheduled +
      counts.awaitingParts +
      counts.pending +
      counts.qualityCheck;
    const revenue = dailyRevenue(new Date());
    return HttpResponse.json<WorkshopStatisticsData>({
      totalRevenue: empty ? null : revenue,
      activeWorkOrders: empty ? null : active,
      vehiclesInService: empty
        ? null
        : counts.inProgress + counts.awaitingParts + counts.qualityCheck,
      completedJobs: empty ? null : counts.completed,
    });
  }),
  http.get('/api/dashboard/revenue', async () => {
    const scenario = getScenario();
    await delay(350);
    if (scenario === 'error') return new HttpResponse(null, { status: 503 });

    return HttpResponse.json<DailyRevenue[]>(
      scenario === 'demo' ? createRevenue() : [],
    );
  }),
];
