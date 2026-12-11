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
