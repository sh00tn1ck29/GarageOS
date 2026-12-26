export const periods = [7, 30, 90] as const;
export type Period = (typeof periods)[number];

export type DailyRevenue = {
  date: string;
  revenue: number | null;
};

export type RevenueChartProps = {
  days: Period;
  today?: Date;
  onPeriodChange: (days: Period) => void;
  locale?: string;
  currency?: string;
} & (
  | { status: 'empty' }
  | { status: 'loading' }
  | { status: 'error'; onRetry?: () => void }
  | { status: 'ready'; data: readonly DailyRevenue[] }
);
