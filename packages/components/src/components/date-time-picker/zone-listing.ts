import { isValidZone } from '@warlockcode/warui-core/datetime/zone';
import { resolveZoneId, type OffsetLabelFormat, offsetLabel, offsetMinutes } from './zone-identity.js';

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
