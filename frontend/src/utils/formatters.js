export const TODAY = new Intl.DateTimeFormat('en', {
  weekday: 'long',
  month: 'long',
  day: '2-digit',
}).format(new Date()).toUpperCase();

export function money(value) {
  return new Intl.NumberFormat('en-NP', {
    style: 'currency',
    currency: 'NPR',
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

export function dateTime(value) {
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(value));
}
