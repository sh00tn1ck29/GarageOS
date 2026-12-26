import './DashboardPage.scss';

import { useState } from 'react';

import { NewWorkOrderButton } from '@/features/create-work-order';
import { mocksEnabled } from '@/shared/config/api';
import { calendarDate, workshopToday } from '@/shared/lib/calendarDate';
import { useWorkspace } from '@/shared/model/workspace';
import { Icon } from '@/shared/ui/icon';
import { RecentWorkOrders } from '@/widgets/recent-work-orders';
import type { RevenuePeriod } from '@/widgets/revenue-chart';
import { RevenueChart } from '@/widgets/revenue-chart';
import { WorkOrderStatus } from '@/widgets/work-order-status';
import { WorkshopStatistics } from '@/widgets/workshop-statistics';

import { useDashboardData } from '../api/useDashboardData';

export function DashboardPage() {
  const [days, setDays] = useState<RevenuePeriod>(30);
  const workshop = useWorkspace();
  const today = workshopToday(workshop?.timezone);
  const showRevenue = workshop?.role !== 'mechanic';
  const range = {
    from: calendarDate(today, 1 - days),
    to: calendarDate(today),
  };
  const { statistics, revenue, orderStatus, recentOrders } =
    useDashboardData(range);
  const dateLabel = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
    .format(today)
    .replaceAll('/', '.');

  return (
    <div className="dashboard-page">
      <div className="dashboard-page__heading">
        <div>
          <p className="dashboard-page__eyebrow">
            Shop overview
            {mocksEnabled && (
              <span className="dashboard-page__mock-label">Mock data</span>
            )}
          </p>
          <h1>Dashboard</h1>
          <p className="dashboard-page__description">
            Here’s what’s happening at your shop today.
          </p>
        </div>
        <div className="dashboard-page__actions">
          <div className="dashboard-page__date">
            <Icon name="calendar" />
            <time dateTime={range.to}>{dateLabel}</time>
          </div>
          {!showRevenue && (
            <select
              className="dashboard-page__date"
              aria-label="Dashboard date range"
              value={days}
              onChange={(e) => setDays(Number(e.target.value) as RevenuePeriod)}
            >
              {[7, 30, 90].map((period) => (
                <option key={period} value={period}>
                  Last {period} days
                </option>
              ))}
            </select>
          )}
          <NewWorkOrderButton />
        </div>
      </div>
      <WorkshopStatistics
        {...statistics}
        currency={workshop?.currency}
        showRevenue={showRevenue}
      />
      <div className="dashboard-page__charts">
        {showRevenue && (
          <RevenueChart
            {...revenue}
            today={today}
            currency={workshop?.currency}
            days={days}
            onPeriodChange={setDays}
          />
        )}
        <WorkOrderStatus {...orderStatus} range={range} />
      </div>
      <RecentWorkOrders {...recentOrders} />
    </div>
  );
}
