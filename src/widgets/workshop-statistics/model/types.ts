export type WorkshopStatisticsData = {
  totalRevenue: number | null;
  activeWorkOrders: number | null;
  vehiclesInService: number | null;
  completedJobs: number | null;
};

export type WorkshopStatisticsProps = {
  showRevenue?: boolean;
  locale?: string;
  currency?: string;
} & (
  | { status: 'empty' }
  | { status: 'loading' }
  | { status: 'error'; onRetry?: () => void }
  | { status: 'ready'; data: WorkshopStatisticsData }
);
