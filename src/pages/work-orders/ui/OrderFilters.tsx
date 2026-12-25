import { workOrderStatuses } from '@/entities/work-order';

import type {
  mechanicFilter,
  OrderFilter,
  OrderFilters as FilterValues,
} from '../model/filters';

type OrderFiltersProps = {
  filters: FilterValues;
  mechanics: ReturnType<typeof mechanicFilter>;
  onChange: (key: OrderFilter, value: string) => void;
};

export function OrderFilters({
  filters,
  mechanics,
  onChange,
}: OrderFiltersProps) {
  const searchLabel = 'Search order, customer, vehicle or plate';
  return (
    <div
      className="work-orders-page__filters"
      role="group"
      aria-label="Work order filters"
    >
      <input
        className="work-orders-page__search"
        type="search"
        placeholder={searchLabel}
        aria-label={searchLabel}
        value={filters.q}
        onChange={(event) => onChange('q', event.target.value)}
      />
      <select
        aria-label="Order status filter"
        value={filters.status}
        onChange={(event) => onChange('status', event.target.value)}
      >
        <option value="">All Statuses</option>
        {workOrderStatuses.map(({ key, label }) => (
          <option key={key} value={label}>
            {label}
          </option>
        ))}
      </select>
      <select
        aria-label="Assigned mechanic filter"
        value={mechanics.value}
        onChange={(event) => onChange('mechanic', event.target.value)}
      >
        <option value="">All Mechanics</option>
        {mechanics.options.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <label>
        Start date from
        <input
          type="date"
          value={filters.from}
          max={filters.to || undefined}
          onChange={(event) => onChange('from', event.target.value)}
        />
      </label>
      <label>
        Start date to
        <input
          type="date"
          value={filters.to}
          min={filters.from || undefined}
          onChange={(event) => onChange('to', event.target.value)}
        />
      </label>
    </div>
  );
}
