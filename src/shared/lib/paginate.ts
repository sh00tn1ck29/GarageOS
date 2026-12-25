export function paginate<T>(
  items: readonly T[],
  params: URLSearchParams,
  pageSize = 10,
) {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const requested = Number(params.get('page'));
  const page =
    Number.isSafeInteger(requested) && requested > 0
      ? Math.min(requested, pageCount)
      : 1;
  const offset = (page - 1) * pageSize;
  const end = Math.min(offset + pageSize, total);

  return {
    rows: items.slice(offset, end),
    pagination: { page, pageCount, start: total ? offset + 1 : 0, end, total },
  };
}
