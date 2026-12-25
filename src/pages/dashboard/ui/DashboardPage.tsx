import './DashboardPage.scss';

import { Link } from 'react-router';

import { routePaths } from '@/shared/config/routes';
import { Icon } from '@/shared/ui/icon';
import { WorkshopStatistics } from '@/widgets/workshop-statistics';

export function DashboardPage() {
  const today = new Date();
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
          <p className="dashboard-page__eyebrow">Shop overview</p>
          <h1>Dashboard</h1>
          <p className="dashboard-page__description">
            Here’s what’s happening at your shop today.
          </p>
        </div>
        <div className="dashboard-page__actions">
          <div className="dashboard-page__date">
            <Icon name="calendar" />
            <time
              dateTime={`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`}
            >
              {dateLabel}
            </time>
          </div>
          <Link
            className="dashboard-page__new-order"
            to={routePaths.newWorkOrder}
          >
            <Icon name="plus" />
            New Work Order
          </Link>
        </div>
      </div>
      <WorkshopStatistics status="empty" />
    </div>
  );
}
