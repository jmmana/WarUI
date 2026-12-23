import { offsetAt, resolveZone, isValidZone } from '@warlockcode/warui-core/datetime/zone';

export const MINUTE = 60_000;

export const HOUR = 3_600_000;

export const DAY = 86_400_000;


export type WarDateTimePickerValueMode =
  'utc' | 'offset' | 'zoned' | 'floating';

export type WarDateTimePickerGapPolicy = 'forward' | 'backward' | 'reject';

export type WarDateTimePickerOverlapPolicy = 'earlier' | 'later' | 'reject';

export type WarDateTimePickerZoneFallback = 'UTC' | 'local' | 'previous';


/** Legacy and alternative identifiers mapped to their canonical IANA id. */
export const zoneAliases: Readonly<Record<string, string>> = {
  'Asia/Calcutta': 'Asia/Kolkata',
  'Asia/Katmandu': 'Asia/Kathmandu',
  'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  'Asia/Rangoon': 'Asia/Yangon',
  'Europe/Kiev': 'Europe/Kyiv',
  'US/Eastern': 'America/New_York',
  'US/Central': 'America/Chicago',
  'US/Mountain': 'America/Denver',
  'US/Pacific': 'America/Los_Angeles',
  'America/Buenos_Aires': 'America/Argentina/Buenos_Aires',
  'Etc/UTC': 'UTC',
  'Etc/GMT': 'UTC',
  GMT: 'UTC',
  Z: 'UTC',
  Zulu: 'UTC',
};


export const pad = (n: number, size = 2): string =>
  String(Math.abs(n)).padStart(size, '0');


/** Offset of a zone at an instant in minutes (fractions are kept for historical offsets). */
export function offsetMinutes(instant: number, zone: string): number {
  return offsetAt(instant, resolveZone(zone)) / MINUTE;
}


export interface ZoneResolution {
  /** The id that will be used. */
  zone: string;
  /** What the caller asked for. */
  requested: string | undefined;
  valid: boolean;
  /** True when the requested id was replaced by the fallback. */
  fallbackUsed: boolean;
  /** True when an alias was rewritten to its canonical id. */
  aliased: boolean;
}


/** Canonicalises a zone id, applying aliases and the fallback for unknown ids. */
export function resolveZoneId(
  requested: string | undefined,
  fallback: WarDateTimePickerZoneFallback = 'UTC',
  previous?: string,
  known: (zone: string) => boolean = isValidZone,
): ZoneResolution {
  if (requested === undefined || requested === '' || requested === 'local') {
    return {
      zone: resolveZone(undefined),
      requested,
      valid: true,
      fallbackUsed: false,
      aliased: false,
    };
  }
  const aliased = zoneAliases[requested];
  const candidate = aliased ?? requested;
  if (known(candidate)) {
    return {
      zone: candidate,
      requested,
      valid: true,
      fallbackUsed: false,
      aliased: aliased !== undefined,
    };
  }
  const zone =
    fallback === 'local'
      ? resolveZone(undefined)
      : fallback === 'previous'
        ? (previous ?? 'UTC')
        : 'UTC';
  return { zone, requested, valid: false, fallbackUsed: true, aliased: false };
}


export type OffsetLabelFormat = 'iso' | 'short' | 'gmt' | 'long';


/**
 * Formats an offset in minutes. Offsets with seconds (historical local mean time) follow
 * `rounding`: `round` (default) and `truncate` keep minutes, `seconds` shows them.
 */
export function formatOffset(
  minutes: number,
  format: OffsetLabelFormat = 'iso',
  rounding: 'round' | 'truncate' | 'seconds' = 'round',
): string {
  const sign = minutes < 0 ? '-' : '+';
  const total = Math.abs(minutes) * 60;
  const seconds =
    rounding === 'seconds'
      ? Math.round(total)
      : (rounding === 'truncate' ? Math.floor : Math.round)(total / 60) * 60;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const iso = `${sign}${pad(h)}:${pad(m)}${rounding === 'seconds' && s ? `:${pad(s)}` : ''}`;
  if (format === 'iso') return iso;
  if (format === 'gmt') return `GMT${iso}`;
  if (format === 'long') return `UTC${iso}`;
  return `UTC${sign}${h}${m ? `:${pad(m)}` : ''}`;
}


/** The offset label for an instant in a zone, such as `UTC+5:30`. */
export function offsetLabel(
  instant: number,
  zone: string,
  format: OffsetLabelFormat = 'short',
  rounding: 'round' | 'truncate' | 'seconds' = 'round',
): string {
  return formatOffset(offsetMinutes(instant, zone), format, rounding);
}
