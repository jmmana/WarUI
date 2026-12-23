import { resolveZone } from '@warlockcode/warui-core/datetime/zone';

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
