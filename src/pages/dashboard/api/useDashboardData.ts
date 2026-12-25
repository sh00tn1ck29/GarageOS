import { useQuery } from '@tanstack/react-query';

import type { WorkOrderSummary } from '@/entities/work-order';
import { getJson } from '@/shared/api/getJson';
import { apiBaseUrl } from '@/shared/config/api';
import type { DailyRevenue } from '@/widgets/revenue-chart';
import type { WorkOrderStatusCounts } from '@/widgets/work-order-status';
import type { WorkshopStatisticsData } from '@/widgets/workshop-statistics';

type DashboardResources = {
  statistics: WorkshopStatisticsData;
  revenue: DailyRevenue[];
  'work-order-status': WorkOrderStatusCounts;
  'recent-work-orders': WorkOrderSummary[];
};

type DateRange = { from: string; to: string };

function useDashboardResource<K extends keyof DashboardResources>(
  resource: K,
  range?: DateRange,
) {
  const search = range ? '?' + new URLSearchParams(range).toString() : '';
  const query = useQuery({
    queryKey: ['dashboard', resource, range],
    queryFn: ({ signal }) =>
      getJson<DashboardResources[K]>(`/dashboard/${resource}${search}`, signal),
    enabled: Boolean(apiBaseUrl),
  });

  if (!apiBaseUrl) return { status: 'empty' } as const;
  if (query.data !== undefined)
    return { status: 'ready', data: query.data } as const;
  if (query.isError)
    return { status: 'error', onRetry: () => query.refetch() } as const;
  return { status: 'loading' } as const;
}

export function useDashboardData(range: DateRange) {
  const statistics = useDashboardResource('statistics', range);
  const revenue = useDashboardResource('revenue');
  const orderStatus = useDashboardResource('work-order-status', range);
  const recentOrders = useDashboardResource('recent-work-orders');
  return { statistics, revenue, orderStatus, recentOrders };
}
