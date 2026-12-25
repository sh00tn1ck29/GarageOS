import { calendarDate } from '@/shared/lib/calendarDate';

import type { DailyRevenue, Period } from './types';

export function revenueSeries(
  data: readonly DailyRevenue[],
  days: Period,
  today = new Date(),
): DailyRevenue[] {
  const amounts = new Map(data.map(({ date, revenue }) => [date, revenue]));
  return Array.from({ length: days }, (_, index) => {
    const date = calendarDate(today, 1 - days + index);
    const revenue = amounts.get(date);
    return {
      date,
      revenue:
        typeof revenue === 'number' && Number.isFinite(revenue)
          ? revenue
          : null,
    };
  });
}
