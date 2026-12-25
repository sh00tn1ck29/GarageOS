import { Icon } from '../icon';

type Props<Key extends string> = {
  label: string;
  columns: readonly (readonly [Key, string, boolean?])[];
  sort?: Key;
  descending: boolean;
  onChange: (key: Key | undefined, descending: boolean) => void;
};

export function CompactSort<Key extends string>({
  label,
  columns,
  sort,
  descending,
  onChange,
}: Props<Key>) {
  return (
    <div className="directory__sort">
      <select
        aria-label={label}
        value={sort ?? ''}
        onChange={(event) => {
          const column = columns.find(([key]) => key === event.target.value);
          onChange(column?.[0], false);
        }}
      >
        <option value="">Default order</option>
        {columns.map(
          ([key, title, sortable]) =>
            sortable !== false && (
              <option key={key} value={key}>
                {title}
              </option>
            ),
        )}
      </select>
      <button
        type="button"
        aria-label={descending ? 'Sort ascending' : 'Sort descending'}
        className="record-button"
        disabled={!sort}
        onClick={() => onChange(sort, !descending)}
      >
        <Icon name={descending ? 'sortDown' : 'sortUp'} />
      </button>
    </div>
  );
}
