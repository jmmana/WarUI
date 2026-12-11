import {
  instantToWall,
  isValidZone,
  offsetAt,
  resolveZone,
  wallParts,
  wallToInstant,
} from '@warlockcode/warui-core';

const MINUTE = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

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

const pad = (n: number, size = 2): string =>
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

function isoWall(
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

// --- typed input -------------------------------------------------------------------------

export const defaultAbbreviations: Readonly<Record<string, number>> = {
  UTC: 0,
  GMT: 0,
  Z: 0,
  EST: -300,
  EDT: -240,
  CST: -360,
  CDT: -300,
  MST: -420,
  MDT: -360,
  PST: -480,
  PDT: -420,
  CET: 60,
  CEST: 120,
  IST: 330,
  JST: 540,
};

/** Splits a trailing offset or abbreviation off typed text. */
export function splitZoneSuffix(
  text: string,
  abbreviations: Readonly<Record<string, number>> = defaultAbbreviations,
): { text: string; offset: number | null; zone: string | null } {
  const trimmed = text.trim();
  const offset = /\s*(?:UTC|GMT)?([+-])(\d\d)(?::?(\d\d))?$/.exec(trimmed);
  if (offset) {
    const minutes = Number(offset[2]) * 60 + Number(offset[3] ?? 0);
    return {
      text: trimmed.slice(0, offset.index).trim(),
      offset: offset[1] === '-' ? -minutes : minutes,
      zone: null,
    };
  }
  const named = /\s+([A-Za-z]+\/[A-Za-z_/+-]+)$/.exec(trimmed);
  if (named?.[1]) {
    const found = resolveZoneId(named[1]);
    if (found.valid)
      return {
        text: trimmed.slice(0, named.index).trim(),
        offset: null,
        zone: found.zone,
      };
  }
  const abbr = /\s+([A-Z]{1,5})$/.exec(trimmed);
  if (abbr?.[1] && abbreviations[abbr[1]] !== undefined) {
    return {
      text: trimmed.slice(0, abbr.index).trim(),
      offset: abbreviations[abbr[1]] ?? null,
      zone: null,
    };
  }
  return { text: trimmed, offset: null, zone: null };
}

// --- zone list ---------------------------------------------------------------------------

export const commonZones: readonly string[] = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Bogota',
  'America/Sao_Paulo',
  'Europe/London',
  'Europe/Berlin',
  'Europe/Paris',
  'Africa/Cairo',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Kathmandu',
  'Asia/Tokyo',
  'Australia/Sydney',
  'Australia/Lord_Howe',
  'Pacific/Auckland',
];

export interface ZoneOption {
  id: string;
  label: string;
  group: string;
  offset: string;
}

/** Builds selector options with a label, a region or offset group and the current offset. */
export function zoneOptions(
  ids: readonly string[],
  at: number,
  options: {
    groupBy?: 'region' | 'offset' | 'none';
    labelFormatter?: (id: string, offset: string) => string;
    offsetFormat?: OffsetLabelFormat;
  } = {},
): ZoneOption[] {
  return ids.map((id) => {
    const offset = offsetLabel(at, id, options.offsetFormat ?? 'short');
    const city = id.split('/').at(-1)?.replace(/_/g, ' ') ?? id;
    const group =
      options.groupBy === 'none'
        ? ''
        : options.groupBy === 'offset'
          ? offset
          : (id.split('/')[0] ?? id);
    return {
      id,
      label: options.labelFormatter?.(id, offset) ?? `${city} (${offset})`,
      group,
      offset,
    };
  });
}

/** Filters options by id, city, or offset text, ranking prefix matches first. */
export function searchZones(
  list: readonly ZoneOption[],
  query: string,
): ZoneOption[] {
  const q = query.trim().toLowerCase().replace(/\s+/g, '_');
  if (!q) return [...list];
  const rank = (o: ZoneOption): number => {
    const id = o.id.toLowerCase();
    const city = id.split('/').at(-1) ?? id;
    if (city.startsWith(q)) return 0;
    if (id.includes(q)) return 1;
    if (o.offset.toLowerCase().includes(q.replace(/_/g, ''))) return 2;
    return 3;
  };
  return list
    .map((o) => [o, rank(o)] as const)
    .filter(([, r]) => r < 3)
    .sort((a, b) => a[1] - b[1])
    .map(([o]) => o);
}

// --- provider, clock, events, announcements ----------------------------------------------

export interface WarDateTimePickerZoneProvider {
  version: string;
  isValid(zone: string): boolean;
  /** Offset in minutes of `zone` at `instant`. */
  offsetMinutes(instant: number, zone: string): number;
}

/** A provider backed by fixed rules, for tests and environments without Intl zone data. */
export function createRuleProvider(
  rules: Readonly<Record<string, (instant: number) => number>>,
  version = 'rules-1',
): WarDateTimePickerZoneProvider {
  return {
    version,
    isValid: (zone) => zone in rules,
    offsetMinutes: (instant, zone) => {
      const rule = rules[zone];
      if (!rule) throw new Error(`Unknown zone ${zone}`);
      return rule(instant);
    },
  };
}

/** Offset lookup through a provider, falling back to Intl and reporting provider errors. */
export function providerOffset(
  instant: number,
  zone: string,
  provider: WarDateTimePickerZoneProvider | undefined,
  onError?: (error: unknown) => void,
): number {
  if (provider) {
    try {
      return provider.offsetMinutes(instant, zone);
    } catch (error) {
      onError?.(error);
    }
  }
  return isValidZone(zone) ? offsetMinutes(instant, zone) : 0;
}

export interface ZoneClock {
  now(): number;
  runtimeTimeZone: string;
}

/** A clock and runtime zone that tests and server rendering can pin. */
export function createZoneClock(fixed?: {
  now?: number;
  runtimeTimeZone?: string;
}): ZoneClock {
  return {
    now: () => fixed?.now ?? Date.now(),
    runtimeTimeZone: fixed?.runtimeTimeZone ?? resolveZone(undefined),
  };
}

/** Which zone to show while hydrating: the one the server rendered, or the client's. */
export function hydrationZone(
  server: string,
  client: string,
  strategy: 'server' | 'client' = 'server',
): string {
  return strategy === 'server' ? server : client;
}

export type ZoneEventType =
  | 'displayTimeZoneChange'
  | 'dstResolved'
  | 'valueCoerced'
  | 'invalidChange'
  | 'invalidTimeZone';

export interface ZoneLogEntry {
  type: ZoneEventType;
  detail: Record<string, unknown>;
  at: number;
}

/** A bounded, ordered record of zone and DST events. */
export function createZoneLog(
  limit = 50,
  clock: () => number = Date.now,
): {
  entries: ZoneLogEntry[];
  push(type: ZoneEventType, detail: Record<string, unknown>): void;
  clear(): void;
} {
  const entries: ZoneLogEntry[] = [];
  return {
    entries,
    push(type, detail) {
      entries.push({ type, detail, at: clock() });
      if (entries.length > limit) entries.shift();
    },
    clear() {
      entries.length = 0;
    },
  };
}

export const defaultZoneMessages = {
  gapForward:
    'Moved forward to {time} because {requested} does not exist in {zone}.',
  gapBackward:
    'Moved back to {time} because {requested} does not exist in {zone}.',
  overlapEarlier: '{time} happens twice in {zone}; the earlier one was used.',
  overlapLater: '{time} happens twice in {zone}; the later one was used.',
  rejected: '{requested} is not a valid time in {zone}.',
  zoneChanged: 'Times are now shown in {zone}.',
} as const;

export type ZoneMessageKey = keyof typeof defaultZoneMessages;

/** Builds the announcement for an adjustment; `terse` keeps only the outcome. */
export function announceAdjustment(
  key: ZoneMessageKey,
  values: { time?: string; requested?: string; zone: string },
  options: {
    verbosity?: 'terse' | 'verbose';
    messages?: Partial<Record<ZoneMessageKey, string>>;
  } = {},
): string {
  const template = options.messages?.[key] ?? defaultZoneMessages[key];
  const text = template.replace(/\{(\w+)\}/g, (_, name: string) =>
    String((values as Record<string, string | undefined>)[name] ?? ''),
  );
  if (options.verbosity === 'terse') {
    const short: Record<ZoneMessageKey, string> = {
      gapForward: `Moved to ${values.time ?? ''}`,
      gapBackward: `Moved to ${values.time ?? ''}`,
      overlapEarlier: 'Earlier time used',
      overlapLater: 'Later time used',
      rejected: 'Time not valid',
      zoneChanged: values.zone,
    };
    return options.messages?.[key] === undefined ? short[key] : text;
  }
  return text;
}

export interface StartOfDay {
  /** First instant that belongs to the calendar day, or null when the day never happened. */
  instant: number | null;
  /** Wall time of that instant (00:00, or later when midnight is skipped). */
  wall: number | null;
  /** The whole day was skipped by a calendar change (Pacific/Apia, 2011-12-30). */
  skipped: boolean;
  /** Midnight itself does not exist, so the day starts later. */
  midnightShifted: boolean;
}

/** First valid instant of the calendar day holding `wall` in `zone`. */
export function startOfDay(wall: number, zone: string): StartOfDay {
  const z = resolveZone(zone);
  const day = Math.floor(wall / DAY) * DAY;
  const instant = wallToInstant(day, z);
  const landed = instantToWall(instant, z);
  if (Math.floor(landed / DAY) * DAY !== day)
    return { instant: null, wall: null, skipped: true, midnightShifted: false };
  return {
    instant,
    wall: landed,
    skipped: false,
    midnightShifted: landed !== day,
  };
}

/** True for a calendar day that did not occur in `zone`. */
export function isDaySkipped(wall: number, zone: string): boolean {
  return startOfDay(wall, zone).skipped;
}

export interface RangeLength {
  /** Calendar days between the two dates (nights for a booking). */
  days: number;
  /** Exact elapsed hours between the two start-of-day instants. */
  hours: number;
}

/** Counts calendar days, not 24-hour blocks, plus the true elapsed hours. */
export function getRangeLength(
  startWall: number,
  endWall: number,
  zone: string,
): RangeLength {
  const a = Math.floor(startWall / DAY) * DAY;
  const b = Math.floor(endWall / DAY) * DAY;
  const from = startOfDay(a, zone).instant;
  const to = startOfDay(b, zone).instant;
  const hours =
    from === null || to === null ? (b - a) / HOUR : (to - from) / HOUR;
  return { days: Math.round((b - a) / DAY), hours };
}

/** Text a server and a client both produce for the same instant, zone and locale. */
export function deterministicRender(
  instant: number,
  zone: string,
  locale: string,
): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: resolveZone(zone),
    dateStyle: 'full',
    timeStyle: 'long',
  }).format(instant);
}
