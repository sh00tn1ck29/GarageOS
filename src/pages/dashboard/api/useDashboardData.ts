import { useQuery } from '@tanstack/react-query';

import type { WorkOrderSummary } from '@/entities/work-order';
import { orderListColumns, orderListItem } from '@/entities/work-order';
import { getJson } from '@/shared/api/getJson';
import { getSupabase } from '@/shared/api/supabase';
import { apiBaseUrl } from '@/shared/config/api';
import { useWorkspace } from '@/shared/model/workspace';
import type { DailyRevenue } from '@/widgets/revenue-chart';
import type { WorkOrderStatusCounts } from '@/widgets/work-order-status';
import type { WorkshopStatisticsData } from '@/widgets/workshop-statistics';

type DateRange = { from: string; to: string };

function useResource<T>(
  key: readonly unknown[],
  enabled: boolean,
  load: (signal: AbortSignal) => Promise<T>,
) {
  const query = useQuery({
    queryKey: ['dashboard', ...key],
    queryFn: ({ signal }) => load(signal),
    enabled,
  });
  if (!enabled) return { status: 'empty' } as const;
  if (query.data !== undefined)
    return { status: 'ready', data: query.data } as const;
  if (query.isError)
    return { status: 'error', onRetry: () => query.refetch() } as const;
  return { status: 'loading' } as const;
}

function reportArgs(workshopId: string, range: DateRange) {
  return { p_workshop_id: workshopId, p_from: range.from, p_to: range.to };
}

async function getReport(
  workshopId: string,
  range: DateRange,
  signal: AbortSignal,
) {
  const { data, error } = await getSupabase()
    .rpc('get_dashboard_statistics', reportArgs(workshopId, range))
    .abortSignal(signal)
    .single();
  if (error) throw error;
  const counts = data.status_counts;
  if (!counts || typeof counts !== 'object' || Array.isArray(counts)) {
    throw new Error('Missing work order statistics.');
  }
  const count = (key: string) => {
    const value = counts[key];
    if (typeof value !== 'number') throw new Error('Invalid work order count.');
    return value;
  };
  return {
    statistics: {
      totalRevenue: data.total_revenue,
      activeWorkOrders: data.active_work_orders,
      vehiclesInService: data.vehicles_in_service,
      completedJobs: data.completed_jobs,
    },
    counts: {
      inProgress: count('in_progress'),
      scheduled: count('scheduled'),
      completed: count('completed'),
      pending: count('pending'),
      awaitingParts: count('awaiting_parts'),
      qualityCheck: count('quality_check'),
      cancelled: count('cancelled'),
    },
  };
}

export function useDashboardData(range: DateRange) {
  const workshop = useWorkspace();
  const enabled = Boolean(workshop || apiBaseUrl);
  const search = new URLSearchParams(range).toString();

  const report = useResource(['statistics', range], enabled, async (signal) =>
    workshop
      ? getReport(workshop.id, range, signal)
      : {
          statistics: await getJson<WorkshopStatisticsData>(
            '/dashboard/statistics?' + search,
            signal,
          ),
          counts: null,
        },
  );
  const legacyCounts = useResource(
    ['work-order-status', range],
    Boolean(apiBaseUrl),
    (signal) =>
      getJson<WorkOrderStatusCounts>(
        '/dashboard/work-order-status?' + search,
        signal,
      ),
  );
  const revenue = useResource(
    ['revenue', workshop ? range : undefined],
    enabled && workshop?.role !== 'mechanic',
    async (signal) => {
      if (!workshop)
        return getJson<DailyRevenue[]>('/dashboard/revenue', signal);
      const { data, error } = await getSupabase()
        .rpc('get_revenue_series', reportArgs(workshop.id, range))
        .abortSignal(signal);
      if (error) throw error;
      return data;
    },
  );
  const recentOrders = useResource(
    ['recent-work-orders'],
    enabled,
    async (signal) => {
      if (!workshop)
        return getJson<WorkOrderSummary[]>(
          '/dashboard/recent-work-orders',
          signal,
        );
      const { data, error } = await getSupabase()
        .from('work_order_list')
        .select(orderListColumns)
        .eq('workshop_id', workshop.id)
        .neq('status', 'draft')
        .order('created_at', { ascending: false })
        .order('id')
        .limit(5)
        .abortSignal(signal);
      if (error) throw error;
      return data.map(orderListItem);
    },
  );
  const statistics =
    report.status === 'ready'
      ? { status: 'ready' as const, data: report.data.statistics }
      : report;
  const orderStatus =
    workshop && report.status !== 'ready'
      ? report
      : report.status === 'ready' && report.data.counts
        ? { status: 'ready' as const, data: report.data.counts }
        : legacyCounts;
  return { statistics, revenue, orderStatus, recentOrders };
}
