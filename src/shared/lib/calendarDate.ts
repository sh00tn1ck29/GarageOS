export function calendarDate(date: Date, offset = 0) {
  const day = Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + offset,
  );
  return new Date(day).toISOString().slice(0, 10);
}
