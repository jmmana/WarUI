/** Pure helpers for secondary time-zone axes (labels per row in other IANA zones). */

export interface CalendarSecondaryZone {
  timeZone: string;
  label?: string;
}

export interface CalendarSecondaryAxisLabel {
  zone: string;
  label: string;
  /** Wall-clock time such as `14:30`. */
  time: string;
  /** Date tag (`YYYY-MM-DD`) when the zone's date differs from the primary zone's, else null. */
  dateTag: string | null;
}

function parts(date: Date, timeZone: string): { date: string; time: string } {
  const f = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const p: Record<string, string> = {};
  for (const x of f.formatToParts(date)) p[x.type] = x.value;
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}

/** Labels for one instant in each secondary zone, relative to the primary zone. */
export function calendarSecondaryAxisLabels(
  instant: Date,
  primaryTimeZone: string,
  zones: readonly CalendarSecondaryZone[],
): CalendarSecondaryAxisLabel[] {
  const primary = parts(instant, primaryTimeZone).date;
  return zones.map((z) => {
    const p = parts(instant, z.timeZone);
    return {
      zone: z.timeZone,
      label: z.label ?? z.timeZone,
      time: p.time,
      dateTag: p.date === primary ? null : p.date,
    };
  });
}

/** Moves a zone to the primary position and returns the new primary plus remaining secondaries. */
export function calendarSwapPrimaryZone(
  primary: string,
  zones: readonly CalendarSecondaryZone[],
  index: number,
): { primary: string; zones: CalendarSecondaryZone[] } {
  const chosen = zones[index];
  if (!chosen) return { primary, zones: [...zones] };
  const rest = zones.filter((_, i) => i !== index);
  return { primary: chosen.timeZone, zones: [{ timeZone: primary }, ...rest] };
}

/** Returns a converter from an instant to a local Date showing that instant's wall clock in `timeZone`. */
export function calendarZoneWall(timeZone: string): (instant: Date) => Date {
  const f = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  return (instant) => {
    const p: Record<string, string> = {};
    for (const x of f.formatToParts(instant)) p[x.type] = x.value;
    return new Date(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute), Number(p.second), instant.getMilliseconds());
  };
}

/** Length of the wall-clock day in hours for a date in a zone (23 or 25 across DST changes). */
export function calendarDayHoursInZone(isoDate: string, timeZone: string): number {
  const [y, m, d] = isoDate.split('-').map(Number) as [number, number, number];
  const wall = calendarZoneWall(timeZone);
  let hours = 0;
  const start = Date.UTC(y, m - 1, d - 1);
  for (let h = 0; h < 72; h++) {
    const w = wall(new Date(start + h * 3_600_000));
    if (w.getFullYear() === y && w.getMonth() === m - 1 && w.getDate() === d) hours += 1;
  }
  return hours;
}
