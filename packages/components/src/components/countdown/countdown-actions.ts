/** Helpers for WarCountdown actions: calendar links and milestone crossing. */

export interface CalendarEntry {
  title: string;
  details?: string;
  start: number;
  durationMs: number;
}

function stamp(ms: number): string {
  return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
}

function icsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/** Google Calendar template URL; title and details are percent-encoded data. */
export function googleCalendarUrl(entry: CalendarEntry): string {
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: entry.title,
    dates: `${stamp(entry.start)}/${stamp(entry.start + entry.durationMs)}`,
  });
  if (entry.details) q.set('details', entry.details);
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

/** An `.ics` file as a data URL, for any calendar application. */
export function icsDataUrl(entry: CalendarEntry): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//WarUI//war-countdown//EN',
    'BEGIN:VEVENT',
    `UID:${stamp(entry.start)}-${stamp(entry.durationMs)}@warui`,
    `DTSTAMP:${stamp(entry.start)}`,
    `DTSTART:${stamp(entry.start)}`,
    `DTEND:${stamp(entry.start + entry.durationMs)}`,
    `SUMMARY:${icsText(entry.title)}`,
    ...(entry.details ? [`DESCRIPTION:${icsText(entry.details)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join('\r\n'))}`;
}

/** Every threshold (seconds) passed when the shown seconds move from `previous` to `current`. */
export function crossedAll(
  thresholds: readonly number[],
  previous: number,
  current: number,
  direction: 'down' | 'up',
): number[] {
  return thresholds.filter((t) =>
    direction === 'down'
      ? previous > t && current <= t
      : t > 0 && previous < t && current >= t,
  );
}
