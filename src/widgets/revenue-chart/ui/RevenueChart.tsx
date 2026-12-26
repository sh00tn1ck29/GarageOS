import './RevenueChart.scss';

import { lazy, Suspense } from 'react';

import { revenueSeries } from '../model/revenueSeries';
import type { RevenueChartProps } from '../model/types';
import { periods } from '../model/types';

const RevenuePlot = lazy(() => import('./RevenuePlot'));

export function RevenueChart(props: RevenueChartProps) {
  const {
    status,
    days,
    onPeriodChange,
    locale = 'en-GB',
    currency = 'PLN',
  } = props;
  const series = revenueSeries(
    status === 'ready' ? props.data : [],
    days,
    props.today,
  );
  const hasRevenue = series.some(({ revenue }) => revenue !== null);
  const loading = <p role="status">Loading revenue…</p>;

  return (
    <section
      className="revenue-chart"
      aria-label="Daily revenue"
      aria-busy={status === 'loading'}
    >
      <div className="revenue-chart__header">
        <div>
          <h2 className="revenue-chart__title">Revenue Overview</h2>
          <p className="revenue-chart__subtitle">
            Daily revenue from paid work orders ({currency})
          </p>
        </div>
        <div
          className="revenue-chart__periods"
          role="group"
          aria-label="Dashboard date range"
        >
          {periods.map((period) => (
            <button
              key={period}
              className="revenue-chart__period"
              type="button"
              aria-pressed={days === period}
              aria-label={`Last ${period} days`}
              onClick={() => onPeriodChange(period)}
            >
              {period}D
            </button>
          ))}
        </div>
      </div>
      <div className="revenue-chart__body">
        {status === 'loading' && loading}
        {status === 'error' && (
          <div className="revenue-chart__error" role="alert">
            <p>Unable to load revenue.</p>
            {props.onRetry && (
              <button
                type="button"
                className="revenue-chart__retry"
                onClick={props.onRetry}
              >
                Try again
              </button>
            )}
          </div>
        )}
        {(status === 'ready' || status === 'empty') && (
          <Suspense fallback={loading}>
            <RevenuePlot
              data={series}
              currency={currency}
              locale={locale}
              hasRevenue={hasRevenue}
            />
            {!hasRevenue && (
              <p className="revenue-chart__empty" role="status">
                No revenue data for the last {days} days.
              </p>
            )}
          </Suspense>
        )}
      </div>
    </section>
  );
}
