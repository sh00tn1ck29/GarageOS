import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { DailyRevenue } from '../model/types';

type RevenuePlotProps = {
  data: DailyRevenue[];
  currency: string;
  locale: string;
  hasRevenue: boolean;
};

const tick = { fill: 'var(--color-text-secondary)', fontSize: 12 };

export default function RevenuePlot({
  data,
  currency,
  locale,
  hasRevenue,
}: RevenuePlotProps) {
  const dates = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
  const amounts = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    currencyDisplay: 'code',
  });
  const ticks = new Intl.NumberFormat(locale, {
    notation: 'compact',
    maximumFractionDigits: 2,
  });
  const formatDate = (date: string) => dates.format(new Date(date));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={data}
        margin={{ top: 10, right: 12, bottom: 4, left: 0 }}
        accessibilityLayer={hasRevenue}
        title={`Daily revenue in ${currency}`}
      >
        <CartesianGrid
          vertical={false}
          stroke="var(--color-border)"
          strokeDasharray="4 4"
        />
        <XAxis
          dataKey="date"
          axisLine={false}
          tickLine={false}
          tick={tick}
          tickMargin={10}
          minTickGap={28}
          interval="preserveStartEnd"
          tickFormatter={formatDate}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={hasRevenue ? tick : false}
          width={hasRevenue ? 'auto' : 0}
          domain={hasRevenue ? [0, 'auto'] : [0, 1]}
          tickMargin={12}
          tickFormatter={ticks.format}
        />
        {hasRevenue && (
          <Tooltip
            isAnimationActive={false}
            cursor={{
              stroke: 'var(--color-text-muted)',
              strokeDasharray: '4 4',
            }}
            labelFormatter={(label) => formatDate(String(label))}
            formatter={(value) => amounts.format(Number(value))}
            contentStyle={{
              background: 'var(--color-surface-elevated)',
              border: '1px solid var(--color-border)',
              borderRadius: '0.5rem',
              color: 'var(--color-text-primary)',
            }}
            itemStyle={{ color: 'var(--color-text-primary)', fontWeight: 600 }}
          />
        )}
        <Line
          dataKey="revenue"
          name="Revenue"
          type="monotone"
          stroke="var(--color-primary)"
          strokeWidth={2.5}
          dot={{
            r: data.length === 7 ? 3.5 : 2,
            fill: 'var(--color-primary)',
            strokeWidth: 0,
          }}
          activeDot={{ r: 5, stroke: 'var(--color-surface)', strokeWidth: 2 }}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
