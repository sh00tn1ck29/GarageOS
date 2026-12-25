import type { ReactNode } from 'react';

import { Icon } from '../icon';

type Props = {
  label: string;
  columns: readonly (readonly [string, string])[];
  sort?: string;
  descending: boolean;
  change: (sort: { sort: string; direction: string }) => void;
  children: ReactNode;
};

export function DirectoryTable({
  label,
  columns,
  sort,
  descending,
  change,
  children,
}: Props) {
  return (
    <div
      className="directory__table"
      role="region"
      aria-label={label + ' table'}
      tabIndex={0}
    >
      <table aria-label={label}>
        <thead>
          <tr>
            {columns.map(([key, label]) => (
              <th
                key={key}
                scope="col"
                aria-sort={
                  sort === key
                    ? descending
                      ? 'descending'
                      : 'ascending'
                    : undefined
                }
              >
                <button
                  type="button"
                  onClick={() =>
                    change({
                      sort: key,
                      direction: sort === key && !descending ? 'desc' : 'asc',
                    })
                  }
                >
                  {label}
                  <Icon
                    name={
                      sort !== key ? 'sort' : descending ? 'sortDown' : 'sortUp'
                    }
                  />
                </button>
              </th>
            ))}
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
