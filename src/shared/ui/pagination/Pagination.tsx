import './Pagination.scss';

type PaginationProps = {
  label: string;
  page: number;
  pageCount: number;
  start: number;
  end: number;
  total: number;
  onPageChange: (page: number) => void;
};

export function Pagination({
  label,
  page,
  pageCount,
  start,
  end,
  total,
  onPageChange,
}: PaginationProps) {
  return (
    <nav className="pagination" aria-label={label}>
      <span aria-live="polite" aria-atomic="true">
        {start}–{end} of {total}
      </span>
      <div className="pagination__controls">
        <button
          type="button"
          disabled={page === 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </button>
        <span>
          Page {page} of {pageCount}
        </span>
        <button
          type="button"
          disabled={page === pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </nav>
  );
}
