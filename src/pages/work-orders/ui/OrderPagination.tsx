type OrderPaginationProps = {
  page: number;
  pageCount: number;
  start: number;
  end: number;
  total: number;
  onPageChange: (page: number) => void;
};

export function OrderPagination({
  page,
  pageCount,
  start,
  end,
  total,
  onPageChange,
}: OrderPaginationProps) {
  return (
    <nav
      className="work-orders-page__pagination"
      aria-label="Work order pagination"
    >
      <span aria-live="polite" aria-atomic="true">
        {start}–{end} of {total}
      </span>
      <div className="work-orders-page__controls">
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
