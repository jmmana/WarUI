/** Registry of integrator-supplied calendars used by the calendar engine. */
const DAY = 86_400_000;

export interface AdapterFields {
  year: number;
  /** 1-based month number inside the year. */
  month: number;
  /** 1-based day inside the month. */
  day: number;
  /** Stable key of the month, unique per year and month. */
  key: string;
  era: string;
}

export interface CalendarAdapter {
  id: string;
  /** Calendar fields of a UTC day instant. */
  fields(wall: number): AdapterFields;
  /** Header title such as "P2 FY2024"; defaults to `key`. */
  title?(wall: number, locale: string): string;
  /** Label for a month, used by the month view. */
  monthLabel?(month: number, locale: string): string;
}

const adapters = new Map<string, CalendarAdapter>();

/** Registers (or replaces) a calendar; throws when it fails validation. */
export function registerCalendarAdapter(adapter: CalendarAdapter): void {
  const problems = validateAdapter(adapter);
  if (problems.length > 0)
    throw new Error(`invalid calendar adapter: ${problems.join('; ')}`);
  adapters.set(adapter.id, adapter);
}

export function unregisterCalendarAdapter(id: string): boolean {
  return adapters.delete(id);
}

export function getCalendarAdapter(id: string): CalendarAdapter | undefined {
  return adapters.get(id);
}

/** Conformance checklist; an empty list means the adapter is usable. */
export function validateAdapter(adapter: CalendarAdapter): string[] {
  const problems: string[] = [];
  if (!adapter || typeof adapter.id !== 'string' || adapter.id === '')
    return ['id must be a non-empty string'];
  if (typeof adapter.fields !== 'function')
    return ['fields(wall) must be a function'];
  const base = Date.UTC(2024, 0, 1);
  let previous: AdapterFields | undefined;
  try {
    for (let i = 0; i < 800; i++) {
      const f = adapter.fields(base + i * DAY);
      if (![f.year, f.month, f.day].every(Number.isInteger) || f.day < 1)
        return [`day ${i}: year, month and day must be integers (day >= 1)`];
      if (previous) {
        const sameMonth = previous.key === f.key;
        if (sameMonth && f.day !== previous.day + 1) {
          problems.push(`day ${i}: days inside a month must count up by one`);
          break;
        }
        if (!sameMonth && f.day !== 1) {
          problems.push(`day ${i}: a new month must start at day 1`);
          break;
        }
      }
      previous = f;
    }
  } catch (error) {
    problems.push(`fields threw: ${String(error)}`);
  }
  return problems;
}

/**
 * A 4-4-5 retail calendar: 364-day years from `anchor`, months of 28, 28 and 35 days.
 * Intended as the reference adapter in docs and tests.
 */
export function fiscal445Adapter(
  anchor = Date.UTC(2024, 1, 4),
  id = 'fiscal-445',
): CalendarAdapter {
  const lengths = [28, 28, 35, 28, 28, 35, 28, 28, 35, 28, 28, 35];
  return {
    id,
    fields(wall) {
      const day = Math.floor((wall - anchor) / DAY);
      const yearIndex = Math.floor(day / 364);
      let rest = day - yearIndex * 364;
      let month = 0;
      while (rest >= lengths[month]!) rest -= lengths[month++]!;
      const year = 2024 + yearIndex;
      return {
        year,
        month: month + 1,
        day: rest + 1,
        key: `${year}|P${month + 1}`,
        era: 'FY',
      };
    },
    title: (wall) => {
      const f = fiscal445Adapter(anchor, id).fields(wall);
      return `P${f.month} FY${f.year}`;
    },
    monthLabel: (month) => `P${month}`,
  };
}
