import { wallParts, resolveZone, instantToWall, wallToInstant, offsetAt } from '@warlockcode/warui-core/datetime/zone';
import { pad, type WarDateTimePickerValueMode, offsetMinutes, MINUTE, formatOffset, resolveZoneId, DAY, type WarDateTimePickerGapPolicy, type WarDateTimePickerOverlapPolicy } from './zone-identity.js';

export function isoWall(
  wall: number,
  precision: 'minute' | 'second' | 'ms' = 'second',
): string {
  const p = wallParts(wall);
  const date = `${pad(p.year, 4)}-${pad(p.month)}-${pad(p.day)}`;
  const time = `${pad(p.hour)}:${pad(p.minute)}`;
  if (precision === 'minute') return `${date}T${time}`;
  const sec = `${time}:${pad(p.second)}`;
  return `${date}T${precision === 'ms' || p.millisecond ? `${sec}.${pad(p.millisecond, 3)}` : sec}`;
}


export interface ExpressOptions {
  mode: WarDateTimePickerValueMode;
  /** Zone of the emitted value; defaults to the display zone. */
  valueZone?: string | undefined;
  displayZone?: string | undefined;
  /** Offset (minutes) kept from an inbound value in `offset` mode. */
  preservedOffset?: number | null | undefined;
}


/** Writes an instant as the string a given value mode emits. */
export function expressInstant(
  instant: number,
  options: ExpressOptions,
): string {
  const display = resolveZone(options.displayZone);
  const zone = resolveZone(options.valueZone ?? options.displayZone);
  switch (options.mode) {
    case 'utc':
      return `${isoWall(instant)}Z`;
    case 'floating':
      return isoWall(instantToWall(instant, display));
    case 'offset': {
      const minutes = options.preservedOffset ?? offsetMinutes(instant, zone);
      return `${isoWall(instant + minutes * MINUTE)}${formatOffset(minutes, 'iso', 'seconds')}`;
    }
    case 'zoned': {
      const minutes = offsetMinutes(instant, zone);
      return `${isoWall(instant + minutes * MINUTE)}${formatOffset(minutes, 'iso', 'seconds')}[${zone}]`;
    }
  }
}


export interface ParsedZonedValue {
  /** The instant, or `null` for floating strings. */
  instant: number | null;
  /** Wall clock exactly as written. */
  wall: number;
  offset: number | null;
  zone: string | null;
  /** True when the written offset disagrees with the annotated zone's offset. */
  conflict: boolean;
}


const zonedPattern =
  /^(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d)(?::(\d\d)(?:\.(\d{1,3}))?)?(Z|[+-]\d\d(?::?\d\d)?)?(?:\[([^\]]+)\])?$/;


/** Parses ISO 8601 and RFC 9557 strings (`Z`, `+02:00`, `[Europe/Paris]`, or none). */
export function parseZonedValue(
  text: string,
  options: { offsetConflictPolicy?: 'offset' | 'zone' | 'reject' } = {},
): ParsedZonedValue | undefined {
  const m = zonedPattern.exec(text.trim());
  if (!m) return undefined;
  const [, y, mo, d, h, mi, s, ms, off, zoneId] = m;
  const wall = Date.UTC(
    Number(y),
    Number(mo) - 1,
    Number(d),
    Number(h),
    Number(mi),
    Number(s ?? 0),
    Number((ms ?? '0').padEnd(3, '0')),
  );
  if (Number.isNaN(wall) || wallParts(wall).day !== Number(d)) return undefined;
  let offset: number | null = null;
  if (off === 'Z') offset = 0;
  else if (off) {
    const digits = off.replace(':', '');
    offset =
      (off.startsWith('-') ? -1 : 1) *
      (Number(digits.slice(1, 3)) * 60 + Number(digits.slice(3, 5) || 0));
  }
  const zone = zoneId ? resolveZoneId(zoneId).zone : null;
  let instant: number | null = null;
  let conflict = false;
  if (zone && offset !== null) {
    const byOffset = wall - offset * MINUTE;
    conflict = offsetMinutes(byOffset, zone) !== offset;
    const policy = options.offsetConflictPolicy ?? 'offset';
    if (conflict && policy === 'reject')
      return { instant: null, wall, offset, zone, conflict };
    instant =
      conflict && policy === 'zone' ? wallToInstant(wall, zone) : byOffset;
  } else if (offset !== null) instant = wall - offset * MINUTE;
  else if (zone) instant = wallToInstant(wall, zone);
  return { instant, wall, offset, zone, conflict };
}


// --- DST ---------------------------------------------------------------------------------

export type WallStatus = 'valid' | 'gap' | 'overlap';


/** Whether a wall-clock time exists once, never (spring-forward gap) or twice (fall back). */
export function wallStatus(wall: number, zone: string): WallStatus {
  const z = resolveZone(zone);
  const before = offsetAt(wall - DAY, z);
  const after = offsetAt(wall + DAY, z);
  if (before === after) return 'valid';
  const hits = new Set<number>();
  for (const offset of [before, after]) {
    const t = wall - offset;
    if (offsetAt(t, z) === offset) hits.add(t);
  }
  return hits.size === 0 ? 'gap' : hits.size === 2 ? 'overlap' : 'valid';
}


export interface Resolved {
  instant: number | null;
  status: WallStatus;
  /** What the policy did: nothing, moved the time, or refused it. */
  action: 'none' | 'shifted' | 'earlier' | 'later' | 'rejected';
  /** Wall time after the policy. */
  wall: number | null;
}


/** Applies the gap and overlap policies to a typed wall-clock time. */
export function resolveWall(
  wall: number,
  zone: string,
  policy: {
    gap?: WarDateTimePickerGapPolicy;
    overlap?: WarDateTimePickerOverlapPolicy;
  } = {},
): Resolved {
  const z = resolveZone(zone);
  const status = wallStatus(wall, z);
  if (status === 'valid') {
    const instant = wallToInstant(wall, z);
    return { instant, status, action: 'none', wall };
  }
  if (status === 'gap') {
    const gap = policy.gap ?? 'forward';
    if (gap === 'reject')
      return { instant: null, status, action: 'rejected', wall: null };
    const forward = wallToInstant(wall, z);
    const length = offsetAt(wall + DAY, z) - offsetAt(wall - DAY, z);
    const instant = gap === 'forward' ? forward : forward - length;
    return {
      instant,
      status,
      action: 'shifted',
      wall: instantToWall(instant, z),
    };
  }
  const overlap = policy.overlap ?? 'earlier';
  if (overlap === 'reject')
    return { instant: null, status, action: 'rejected', wall: null };
  const instant = wallToInstant(wall, z, overlap);
  return { instant, status, action: overlap, wall };
}


/** Both instants a repeated wall-clock time can mean, earliest first. */
export function overlapChoices(
  wall: number,
  zone: string,
): [number, number] | null {
  const z = resolveZone(zone);
  if (wallStatus(wall, z) !== 'overlap') return null;
  return [wallToInstant(wall, z, 'earlier'), wallToInstant(wall, z, 'later')];
}
