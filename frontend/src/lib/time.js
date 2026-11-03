const formatters = new Map();

// Intl.DateTimeFormat construction is expensive, so keep one per time zone.
export function formatTime(date, timeZone) {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone });
    formatters.set(timeZone, formatter);
  }
  return formatter.format(date);
}

export function msUntilNextMinute(date) {
  return 60_000 - (date.getTime() % 60_000);
}
