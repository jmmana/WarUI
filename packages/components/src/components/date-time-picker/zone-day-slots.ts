import { resolveZone, wallToInstant, instantToWall } from '@warlockcode/warui-core/datetime/zone';
import { DAY, HOUR, MINUTE, type WarDateTimePickerGapPolicy, type WarDateTimePickerOverlapPolicy } from './zone-identity.js';
import { wallStatus, isoWall, type Resolved, parseZonedValue, resolveWall, expressInstant } from './zone-parsing.js';

/** Length of the calendar day containing `wall`, in hours (23, 24 or 25 around DST). */
export function dayLengthHours(wall: number, zone: string): number {
  const z = resolveZone(zone);
  const start = Math.floor(wall / DAY) * DAY;
  const a = wallToInstant(start, z, 'earlier');
  const b = wallToInstant(start + DAY, z, 'earlier');
  return (b - a) / HOUR;
}


export interface TimeSlot {
  /** Wall-clock label such as `02:30`. */
  label: string;
  wall: number;
  instant: number | null;
  status: 'valid' | 'gap' | 'overlap-first' | 'overlap-second';
}


/**
 * The slots of a day at a step in minutes. Elapsed time drives the list, so a 25-hour day has
 * a repeated hour and a 23-hour day lacks one; `showGaps` adds the missing wall times back,
 * marked as gaps.
 */
export function daySlots(
  wall: number,
  zone: string,
  stepMinutes: number,
  options: { showGaps?: boolean; showDuplicates?: boolean } = {},
): TimeSlot[] {
  const z = resolveZone(zone);
  const day = Math.floor(wall / DAY) * DAY;
  const start = wallToInstant(day, z, 'earlier');
  const end = wallToInstant(day + DAY, z, 'earlier');
  const step = stepMinutes * MINUTE;
  const slots: TimeSlot[] = [];
  const seen = new Set<number>();
  for (let t = start; t < end; t += step) {
    const w = instantToWall(t, z);
    const repeated = seen.has(w);
    seen.add(w);
    if (repeated && options.showDuplicates === false) continue;
    const overlap = wallStatus(w, z) === 'overlap';
    slots.push({
      label: isoWall(w, 'minute').slice(11),
      wall: w,
      instant: t,
      status: overlap
        ? repeated
          ? 'overlap-second'
          : 'overlap-first'
        : 'valid',
    });
  }
  if (options.showGaps) {
    for (let w = day; w < day + DAY; w += step) {
      if (wallStatus(w, z) === 'gap')
        slots.push({
          label: isoWall(w, 'minute').slice(11),
          wall: w,
          instant: null,
          status: 'gap',
        });
    }
    slots.sort(
      (a, b) => a.wall - b.wall || (a.instant ?? 0) - (b.instant ?? 0),
    );
  }
  return slots;
}


/** Steps an instant by minutes with elapsed-time or wall-clock arithmetic. */
export function stepInstant(
  instant: number,
  minutes: number,
  zone: string,
  arithmetic: 'elapsed' | 'wall' = 'elapsed',
): number {
  const z = resolveZone(zone);
  if (arithmetic === 'elapsed') return instant + minutes * MINUTE;
  return wallToInstant(instantToWall(instant, z) + minutes * MINUTE, z);
}


// --- conversions -------------------------------------------------------------------------

/** Re-expresses a floating wall-clock string as a zoned value in `zone`. */
export function toZoned(
  floating: string,
  zone: string,
  options: {
    gap?: WarDateTimePickerGapPolicy;
    overlap?: WarDateTimePickerOverlapPolicy;
  } = {},
): { value: string | null; resolved: Resolved } | undefined {
  const parsed = parseZonedValue(floating);
  if (!parsed) return undefined;
  const resolved = resolveWall(parsed.wall, zone, options);
  return {
    value:
      resolved.instant === null
        ? null
        : expressInstant(resolved.instant, {
            mode: 'zoned',
            valueZone: zone,
            displayZone: zone,
          }),
    resolved,
  };
}


/** Drops the offset and zone from a value, keeping the wall clock of `zone`. */
export function toFloating(value: string, zone: string): string | undefined {
  const parsed = parseZonedValue(value);
  if (!parsed) return undefined;
  if (parsed.instant === null) return isoWall(parsed.wall);
  return isoWall(instantToWall(parsed.instant, resolveZone(zone)));
}


/** The new instant after the display zone changes, under the chosen policy. */
export function changeDisplayZone(
  instant: number,
  from: string,
  to: string,
  policy: 'keep-instant' | 'keep-wall',
  gapOverlap: {
    gap?: WarDateTimePickerGapPolicy;
    overlap?: WarDateTimePickerOverlapPolicy;
  } = {},
): Resolved {
  if (policy === 'keep-instant')
    return {
      instant,
      status: 'valid',
      action: 'none',
      wall: instantToWall(instant, resolveZone(to)),
    };
  return resolveWall(instantToWall(instant, resolveZone(from)), to, gapOverlap);
}


/** Keeps the inbound string when the instant did not change, so a round trip is lossless. */
export function roundTrip(
  inbound: string | undefined,
  instant: number | null,
  express: (instant: number) => string,
): string | null {
  if (instant === null) return null;
  const parsed = inbound === undefined ? undefined : parseZonedValue(inbound);
  if (parsed?.instant === instant && inbound !== undefined) return inbound;
  return express(instant);
}


// --- constraints -------------------------------------------------------------------------

export interface InstantBound {
  min?: string | number | undefined;
  max?: string | number | undefined;
  disabledRanges?:
    readonly { start: string | number; end: string | number }[] | undefined;
  /** Zone used to read bounds written without an offset. */
  constraintTimeZone?: string | undefined;
}


function boundInstant(
  bound: string | number,
  zone: string,
): number | undefined {
  if (typeof bound === 'number') return bound;
  const parsed = parseZonedValue(bound);
  if (!parsed) return undefined;
  return parsed.instant ?? wallToInstant(parsed.wall, zone);
}


/** Checks an instant against bounds and disabled ranges, all compared as instants. */
export function checkInstant(
  instant: number,
  bounds: InstantBound,
): 'ok' | 'before-min' | 'after-max' | 'disabled' {
  const zone = resolveZone(bounds.constraintTimeZone);
  const min =
    bounds.min === undefined ? undefined : boundInstant(bounds.min, zone);
  const max =
    bounds.max === undefined ? undefined : boundInstant(bounds.max, zone);
  if (min !== undefined && instant < min) return 'before-min';
  if (max !== undefined && instant > max) return 'after-max';
  for (const range of bounds.disabledRanges ?? []) {
    const a = boundInstant(range.start, zone);
    const b = boundInstant(range.end, zone);
    if (a !== undefined && b !== undefined && instant >= a && instant < b)
      return 'disabled';
  }
  return 'ok';
}
