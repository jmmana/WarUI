/** Units the picker asks an adapter to work with. */
export type AdapterUnit =
  'day' | 'month' | 'year' | 'hour' | 'minute' | 'second';

/**
 * The only surface the picker uses to talk to a date library. Values are exchanged as epoch
 * milliseconds so the core never depends on a library's object model.
 */
export interface WarDateAdapter<V = unknown> {
  readonly name: string;
  isValid(value: unknown): value is V;
  /** The instant of a library value, in epoch milliseconds. */
  toInstant(value: V): number;
  fromInstant(instant: number): V;
}

const REQUIRED = ['name', 'isValid', 'toInstant', 'fromInstant'] as const;
const registry = new Map<string, WarDateAdapter>();
let defaultAdapter: WarDateAdapter | undefined;

/** The adapter for native `Date` values. */
export const nativeDateAdapter: WarDateAdapter<Date> = {
  name: 'native',
  isValid: (value): value is Date =>
    value instanceof Date && !Number.isNaN(value.getTime()),
  toInstant: (value) => value.getTime(),
  fromInstant: (instant) => new Date(instant),
};

/** Throws a descriptive error naming every missing member. */
export function assertAdapter(
  adapter: unknown,
): asserts adapter is WarDateAdapter {
  const missing = REQUIRED.filter(
    (key) =>
      adapter === null ||
      typeof adapter !== 'object' ||
      !(key in adapter) ||
      (key === 'name'
        ? typeof (adapter as { name: unknown }).name !== 'string'
        : typeof (adapter as Record<string, unknown>)[key] !== 'function'),
  );
  if (missing.length > 0)
    throw new TypeError(
      `Invalid WarDateAdapter: missing or wrong type for ${missing.join(', ')}.`,
    );
}

export function registerAdapter(adapter: WarDateAdapter): void {
  assertAdapter(adapter);
  registry.set(adapter.name, adapter);
}

export function registeredAdapterNames(): string[] {
  return [...registry.keys()];
}

/** Sets the adapter used when an instance does not configure its own. */
export function setDefaultAdapter(
  adapter: WarDateAdapter | string | undefined,
): void {
  defaultAdapter = adapter === undefined ? undefined : resolveAdapter(adapter);
}

export function getDefaultAdapter(): WarDateAdapter | undefined {
  return defaultAdapter;
}

/** Looks an adapter up by name or validates an instance; unknown names list the registered ones. */
export function resolveAdapter(
  adapter: WarDateAdapter | string,
): WarDateAdapter {
  if (typeof adapter === 'string') {
    const found =
      adapter === 'native' ? nativeDateAdapter : registry.get(adapter);
    if (!found)
      throw new RangeError(
        `Unknown date adapter "${adapter}". Registered: ${['native', ...registry.keys()].join(', ')}.`,
      );
    return found;
  }
  assertAdapter(adapter);
  return adapter;
}

export interface ConformanceResult {
  name: string;
  passed: boolean;
  detail?: string;
}

/** Checks the adapter contract. Library authors run this against their adapter. */
export function runAdapterConformance(
  adapter: WarDateAdapter,
): ConformanceResult[] {
  const instants = [0, 1_700_000_000_123, -86_400_000, 951_782_400_000];
  const checks: [string, () => boolean][] = [
    [
      'has the required members',
      () => {
        assertAdapter(adapter);
        return true;
      },
    ],
    [
      'round-trips instants',
      () =>
        instants.every((i) => adapter.toInstant(adapter.fromInstant(i)) === i),
    ],
    [
      'recognises its own values',
      () => instants.every((i) => adapter.isValid(adapter.fromInstant(i))),
    ],
    [
      'rejects non-values',
      () =>
        [null, undefined, 'x', Number.NaN, {}].every(
          (v) => !adapter.isValid(v),
        ),
    ],
    [
      'does not mutate or alias values',
      () => {
        const value = adapter.fromInstant(instants[1] ?? 0);
        const before = adapter.toInstant(value);
        adapter.toInstant(value);
        return adapter.toInstant(value) === before;
      },
    ],
  ];
  return checks.map(([name, run]) => {
    try {
      return run() ? { name, passed: true } : { name, passed: false };
    } catch (error) {
      return { name, passed: false, detail: String(error) };
    }
  });
}

export type TemporalType = 'Instant' | 'ZonedDateTime' | 'PlainDateTime';

/** The part of the Temporal namespace the adapter uses. Pass a polyfill or rely on the global. */
export interface TemporalNamespace {
  Instant: {
    fromEpochMilliseconds(ms: number): {
      toZonedDateTimeISO(zone: string): {
        toPlainDateTime(): unknown;
      };
    };
    prototype: object;
  };
  ZonedDateTime: { prototype: object };
  PlainDateTime: { prototype: object };
}

export interface TemporalAdapterOptions {
  temporalType: TemporalType;
  /** Zone used by ZonedDateTime and PlainDateTime values. Default UTC. */
  timeZone?: string;
  Temporal?: TemporalNamespace;
}

/**
 * Adapter for the Temporal API. Throws a descriptive error when no Temporal implementation
 * is available (the global is missing and no polyfill is passed).
 */
export function createTemporalAdapter(
  options: TemporalAdapterOptions,
): WarDateAdapter {
  const T =
    options.Temporal ??
    (globalThis as { Temporal?: TemporalNamespace }).Temporal;
  if (!T)
    throw new Error(
      'Temporal is not available in this environment. Fix: pass a polyfill with createTemporalAdapter({ Temporal }) or use the native adapter.',
    );
  const zone = options.timeZone ?? 'UTC';
  const kind = options.temporalType;
  const proto = T[kind].prototype;
  type Temporalish = {
    epochMilliseconds?: number;
    toZonedDateTime?: (zone: string) => { epochMilliseconds: number };
  };
  return {
    name: `temporal-${kind}`,
    isValid: (value): value is object =>
      typeof value === 'object' && value !== null && proto.isPrototypeOf(value),
    toInstant: (value) => {
      const v = value as Temporalish;
      if (kind === 'PlainDateTime')
        return (
          v.toZonedDateTime as (z: string) => { epochMilliseconds: number }
        )(zone).epochMilliseconds;
      return v.epochMilliseconds as number;
    },
    fromInstant: (instant) => {
      const base = T.Instant.fromEpochMilliseconds(instant);
      if (kind === 'Instant') return base;
      const zoned = base.toZonedDateTimeISO(zone);
      return kind === 'ZonedDateTime' ? zoned : zoned.toPlainDateTime();
    },
  };
}
