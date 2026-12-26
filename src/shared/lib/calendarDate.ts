export function calendarDate(date: Date, offset = 0) {
  const day = Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + offset,
  );
  return new Date(day).toISOString().slice(0, 10);
}

// Calendar arithmetic uses local date fields. Start at noon on the workshop's
// date, even when the browser is in a different time zone.
export function workshopToday(timeZone?: string) {
  if (!timeZone) return new Date();
  const date = new Intl.DateTimeFormat('sv-SE', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone,
  }).format(new Date());
  return new Date(date + 'T12:00:00');
}
