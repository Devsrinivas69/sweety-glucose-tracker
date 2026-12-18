const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export function todayInIndia(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function isRealDateString(value) {
  if (typeof value !== 'string' || !datePattern.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

export function getReportRanges(selectedDate) {
  const selected = new Date(`${selectedDate}T00:00:00.000Z`);
  const year = selected.getUTCFullYear();
  const month = selected.getUTCMonth();
  const firstOfMonth = new Date(Date.UTC(year, month, 1));
  const firstOfPreviousMonth = new Date(Date.UTC(year, month - 1, 1));
  const lastOfPreviousMonth = new Date(Date.UTC(year, month, 0));
  const toDate = (date) => date.toISOString().slice(0, 10);
  return {
    daily: { from: selectedDate, to: selectedDate },
    monthToDate: { from: toDate(firstOfMonth), to: selectedDate },
    monthly: { from: toDate(firstOfPreviousMonth), to: toDate(lastOfPreviousMonth) }
  };
}
