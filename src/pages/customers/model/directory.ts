import type { Customer } from '@/entities/customer';
import { customerName } from '@/entities/customer';
import { paginate } from '@/shared/lib/paginate';

export const columns = [
  ['code', 'Customer ID'],
  ['name', 'Full Name'],
  ['phone', 'Phone Number'],
  ['email', 'Email'],
  ['vehicleCount', 'Registered Vehicles'],
  ['orderCount', 'Total Orders'],
  ['totalSpending', 'Total Spending'],
] as const;

const collator = new Intl.Collator('pl-PL', {
  numeric: true,
  sensitivity: 'base',
});
function normalize(text: string) {
  return text
    .toLowerCase()
    .replaceAll('ł', 'l')
    .normalize('NFD')
    .replace(/[\p{M}\s()+-]/gu, '');
}

export function customerDirectory(data: Customer[], params: URLSearchParams) {
  const search = normalize(params.get('q') ?? '');
  const sort = columns.find(([key]) => key === params.get('sort'))?.[0];
  const descending = params.get('direction') === 'desc';
  const matches = data.filter(
    (row) =>
      !search ||
      [customerName(row), row.phone, row.email, row.code].some((value) =>
        normalize(value).includes(search),
      ),
  );
  if (sort) {
    const value = (row: Customer) =>
      sort === 'name' ? customerName(row) : row[sort];
    matches.sort((a, b) => {
      const x = value(a);
      const y = value(b);
      return (
        (descending ? -1 : 1) *
        (typeof x === 'number' && typeof y === 'number'
          ? x - y
          : collator.compare(String(x), String(y)))
      );
    });
  }
  return { ...paginate(matches, params), sort, descending };
}
