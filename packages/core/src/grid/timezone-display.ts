/** True when the runtime knows the IANA time zone. */
export function isValidTimeZone(zone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

/** Storage form: always UTC ISO 8601, whatever zone is shown. */
export function toStorageValue(value: Date | string | number): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) throw new RangeError('Invalid date');
  return date.toISOString();
}

/** Offset in minutes of `zone` from UTC at `instant` (positive east of UTC). */
export function zoneOffsetMinutes(instant: Date, zone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(instant);
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  const asUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second'),
  );
  return Math.round(
    (asUtc - Math.floor(instant.getTime() / 1000) * 1000) / 60000,
  );
}

/** Display text such as "2026-12-09 10:30 UTC-05:00" for a stored UTC value. */
export function formatInZone(
  value: Date | string | number,
  zone: string,
): string {
  if (!isValidTimeZone(zone))
    throw new RangeError(`Unknown time zone: ${zone}`);
  const date = new Date(toStorageValue(value));
  const offset = zoneOffsetMinutes(date, zone);
  const shifted = new Date(date.getTime() + offset * 60000).toISOString();
  const sign = offset < 0 ? '-' : '+';
  const abs = Math.abs(offset);
  const hh = String(Math.floor(abs / 60)).padStart(2, '0');
  const mm = String(abs % 60).padStart(2, '0');
  return `${shifted.slice(0, 10)} ${shifted.slice(11, 16)} UTC${sign}${hh}:${mm}`;
}
