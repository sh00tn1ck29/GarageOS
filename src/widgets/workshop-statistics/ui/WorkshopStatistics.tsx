import './WorkshopStatistics.scss';

import type { IconName } from '@/shared/ui/icon';
import { Icon } from '@/shared/ui/icon';

import type {
  WorkshopStatisticsData,
  WorkshopStatisticsProps,
} from '../model/types';

const statistics: {
  key: keyof WorkshopStatisticsData;
  title: string;
  description: string;
  icon: IconName;
}[] = [
  {
    key: 'totalRevenue',
    title: 'Total Revenue',
    description: 'Payments received in this period',
    icon: 'currency',
  },
  {
    key: 'activeWorkOrders',
    title: 'Active Work Orders',
    description: 'Open orders started in this period',
    icon: 'clipboard',
  },
  {
    key: 'vehiclesInService',
    title: 'Vehicles Currently in Service',
    description: 'Vehicles undergoing repairs',
    icon: 'car',
  },
  {
    key: 'completedJobs',
    title: 'Completed Jobs',
    description: 'Completed orders started in this period',
    icon: 'circleCheck',
  },
];

export function WorkshopStatistics(props: WorkshopStatisticsProps) {
  const { status, locale = 'en-GB', currency = 'PLN' } = props;
  const numberFormatter = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
  });
  const currencyFormatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    currencyDisplay: 'code',
  });
  const hasData =
    status === 'ready' &&
    Object.values(props.data).some(
      (value) => value !== null && Number.isFinite(value),
    );

  return (
    <section
      className="workshop-statistics"
      data-hide-revenue={props.showRevenue === false}
      aria-label="Workshop statistics"
      aria-busy={status === 'loading'}
    >
      {status === 'loading' && (
        <p className="workshop-statistics__message" role="status">
          Loading statistics…
        </p>
      )}
      {status === 'error' && (
        <div className="workshop-statistics__error" role="alert">
          <p>Unable to load statistics. Please try again.</p>
          {props.onRetry && (
            <button
              className="workshop-statistics__retry"
              type="button"
              onClick={props.onRetry}
            >
              Try again
            </button>
          )}
        </div>
      )}
      {(status === 'empty' || (status === 'ready' && !hasData)) && (
        <p className="workshop-statistics__message" role="status">
          No statistics available yet.
        </p>
      )}
      {statistics
        .filter(
          ({ key }) => props.showRevenue !== false || key !== 'totalRevenue',
        )
        .map(({ key, title, description, icon }) => {
          const value = status === 'ready' ? props.data[key] : null;
          const formattedValue =
            value !== null && Number.isFinite(value)
              ? (key === 'totalRevenue'
                  ? currencyFormatter
                  : numberFormatter
                ).format(value)
              : null;

          return (
            <article
              className="workshop-statistics__card"
              key={key}
              aria-label={title}
            >
              <div className="workshop-statistics__heading">
                <h2 className="workshop-statistics__title">{title}</h2>
                <span className="workshop-statistics__icon">
                  <Icon name={icon} />
                </span>
              </div>
              <p
                className="workshop-statistics__value"
                aria-label={
                  status === 'loading'
                    ? `${title}: loading`
                    : formattedValue === null
                      ? `${title}: data not available`
                      : undefined
                }
              >
                {status === 'loading' ? (
                  <span
                    className="workshop-statistics__skeleton"
                    aria-hidden="true"
                  />
                ) : (
                  (formattedValue ?? '—')
                )}
              </p>
              <p className="workshop-statistics__description">{description}</p>
            </article>
          );
        })}
    </section>
  );
}
