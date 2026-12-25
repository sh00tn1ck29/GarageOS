import type { Employee } from '@/entities/employee';
import { availability, employeeName } from '@/entities/employee';
import { paginate } from '@/shared/lib/paginate';

export const columns = [
  ['name', 'Full Name'],
  ['specialization', 'Specialization'],
  ['phone', 'Phone Number', false],
  ['email', 'Email', false],
  ['availability', 'Availability'],
  ['activeCount', 'Active Orders'],
  ['completedCount', 'Completed Orders'],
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

export function employeeDirectory(data: Employee[], params: URLSearchParams) {
  const search = normalize(params.get('q') ?? '');
  const requested = params.get('availability') ?? '';
  const filter = Object.hasOwn(availability, requested) ? requested : '';
  const sort = columns.find(
    ([key, , sortable]) => key === params.get('sort') && sortable !== false,
  )?.[0];
  const descending = Boolean(sort) && params.get('direction') === 'desc';
  const matches = data.filter(
    (row) =>
      (!filter || filter === row.availability) &&
      (!search ||
        [employeeName(row), row.specialization, row.phone, row.email].some(
          (value) => normalize(value).includes(search),
        )),
  );
  if (sort) {
    const value = (row: Employee) =>
      sort === 'name'
        ? employeeName(row)
        : sort === 'availability'
          ? availability[row.availability].label
          : row[sort];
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
  return { ...paginate(matches, params), sort, descending, filter };
}
