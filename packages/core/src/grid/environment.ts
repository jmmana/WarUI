import { VERSION } from '../version.js';

/** Version of the benchmark harness that stamps results. */
export const benchHarnessVersion = '1.0.0';

export type EnvironmentProvenance =
  'detected' | 'estimated' | 'user-entered' | 'unavailable';

export const environmentFieldKeys = [
  'browserName',
  'browserVersion',
  'userAgent',
  'os',
  'logicalCores',
  'deviceMemoryGb',
  'devicePixelRatio',
  'viewport',
  'pageZoom',
  'timerResolutionMs',
  'powerSaving',
  'warGridVersion',
  'harnessVersion',
  'timestamp',
  'cpuModel',
  'machineLabel',
] as const;

export type EnvironmentFieldKey = (typeof environmentFieldKeys)[number];

export interface EnvironmentField {
  /** `null` when the source is `unavailable`. */
  readonly value: string | number | boolean | null;
  readonly source: EnvironmentProvenance;
}

export type EnvironmentOverrides = Partial<
  Record<EnvironmentFieldKey, string | number>
>;

export interface EnvironmentInfo {
  readonly schemaVersion: 1;
  readonly fields: Partial<Record<EnvironmentFieldKey, EnvironmentField>>;
  readonly warnings: readonly string[];
}

export interface CollectEnvironmentOptions {
  /** Values typed by the user. They win over detection and are marked `user-entered`. */
  readonly overrides?: EnvironmentOverrides;
  /** Fields left out of the result entirely. */
  readonly exclude?: readonly EnvironmentFieldKey[];
  /** Replaces `navigator`, `window` and `performance` (for tests and workers). */
  readonly globals?: Readonly<Record<string, unknown>>;
  readonly now?: () => number;
}

const attempt = <T>(fn: () => T): T | undefined => {
  try {
    return fn();
  } catch {
    return undefined;
  }
};

const obj = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null
    ? (value as Record<string, unknown>)
    : {};

function parseBrowser(
  ua: string,
): { name: string; version: string } | undefined {
  const rules: [string, RegExp][] = [
    ['Edge', /Edg(?:e|A|iOS)?\/([\d.]+)/],
    ['Opera', /OPR\/([\d.]+)/],
    ['Firefox', /(?:Firefox|FxiOS)\/([\d.]+)/],
    ['Chrome', /(?:Chrome|CriOS)\/([\d.]+)/],
    ['Safari', /Version\/([\d.]+).*Safari/],
  ];
  for (const [name, pattern] of rules) {
    const match = pattern.exec(ua);
    if (match?.[1]) return { name, version: match[1] };
  }
  return undefined;
}

function parseOs(ua: string): string | undefined {
  if (/Android/i.test(ua)) return 'Android';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS';
  if (/Windows/i.test(ua)) return 'Windows';
  if (/Mac OS X|Macintosh/i.test(ua)) return 'macOS';
  if (/CrOS/i.test(ua)) return 'ChromeOS';
  if (/Linux/i.test(ua)) return 'Linux';
  return undefined;
}

/**
 * Smallest positive step of `performance.now()` over a few samples, in
 * milliseconds. Browsers coarsen the timer for privacy, so this is the real
 * granularity of every duration in a result.
 */
export function detectTimerResolution(
  performanceLike: unknown,
): number | undefined {
  const perf = obj(performanceLike);
  if (typeof perf.now !== 'function') return undefined;
  const read = () => (perf.now as () => number).call(performanceLike);
  let best = Infinity;
  for (let sample = 0; sample < 5; sample++) {
    const start = read();
    let t = start;
    for (let n = 0; t === start && n < 1_000_000; n++) t = read();
    if (t > start) best = Math.min(best, t - start);
  }
  return Number.isFinite(best) ? best : undefined;
}

/**
 * Collects the environment of the current run. Never throws: an API that is
 * missing or blocked gives an `unavailable` field. Nothing is sent anywhere.
 */
export function collectEnvironment(
  options: CollectEnvironmentOptions = {},
): EnvironmentInfo {
  const pick = (name: string): unknown =>
    options.globals
      ? options.globals[name]
      : (globalThis as Record<string, unknown>)[name];
  const nav = obj(attempt(() => pick('navigator')));
  const win = obj(attempt(() => pick('window')));
  const perf = attempt(() => pick('performance'));
  const fields: Partial<Record<EnvironmentFieldKey, EnvironmentField>> = {};
  const warnings: string[] = [];
  const set = (
    key: EnvironmentFieldKey,
    value: string | number | boolean | undefined | null,
    source: EnvironmentProvenance,
  ) => {
    fields[key] =
      value === undefined || value === null
        ? { value: null, source: 'unavailable' }
        : { value, source };
  };

  const ua = attempt(() =>
    typeof nav.userAgent === 'string' && nav.userAgent
      ? nav.userAgent
      : undefined,
  );
  const data = obj(nav.userAgentData);
  const parsed = ua ? parseBrowser(ua) : undefined;
  set('userAgent', ua, 'detected');
  set('browserName', parsed?.name, 'detected');
  set('browserVersion', parsed?.version, 'detected');
  const platform = attempt(() =>
    typeof data.platform === 'string' && data.platform
      ? data.platform
      : undefined,
  );
  if (platform) set('os', platform, 'detected');
  else set('os', ua ? parseOs(ua) : undefined, 'estimated');
  set(
    'logicalCores',
    attempt(() =>
      typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency > 0
        ? nav.hardwareConcurrency
        : undefined,
    ),
    'detected',
  );
  set(
    'deviceMemoryGb',
    attempt(() =>
      typeof nav.deviceMemory === 'number' && nav.deviceMemory > 0
        ? nav.deviceMemory
        : undefined,
    ),
    'estimated',
  );
  set(
    'devicePixelRatio',
    attempt(() =>
      typeof win.devicePixelRatio === 'number'
        ? win.devicePixelRatio
        : undefined,
    ),
    'detected',
  );
  set(
    'viewport',
    attempt(() =>
      typeof win.innerWidth === 'number' && typeof win.innerHeight === 'number'
        ? `${win.innerWidth}x${win.innerHeight}`
        : undefined,
    ),
    'detected',
  );
  const zoom = attempt(() =>
    typeof win.outerWidth === 'number' &&
    typeof win.innerWidth === 'number' &&
    win.outerWidth > 0 &&
    win.innerWidth > 0
      ? Math.round((win.outerWidth / win.innerWidth) * 100)
      : undefined,
  );
  set('pageZoom', zoom, 'estimated');
  if (zoom !== undefined && Math.abs(zoom - 100) >= 10)
    warnings.push(
      `Page zoom appears to be ${zoom}%, not 100%. Results may not be comparable.`,
    );
  const resolution = attempt(() => detectTimerResolution(perf));
  set('timerResolutionMs', resolution, 'detected');
  if (resolution !== undefined && resolution >= 0.5)
    warnings.push(
      `The timer is coarsened to ${resolution} ms. Short durations are imprecise.`,
    );
  const connection = obj(nav.connection);
  set(
    'powerSaving',
    attempt(() =>
      typeof connection.saveData === 'boolean'
        ? connection.saveData
        : undefined,
    ),
    'detected',
  );
  set('warGridVersion', VERSION, 'detected');
  set('harnessVersion', benchHarnessVersion, 'detected');
  set(
    'timestamp',
    new Date((options.now ?? Date.now)()).toISOString(),
    'detected',
  );
  set('cpuModel', undefined, 'detected');
  set('machineLabel', undefined, 'detected');

  for (const [key, value] of Object.entries(options.overrides ?? {})) {
    if (!(environmentFieldKeys as readonly string[]).includes(key)) continue;
    if (value === undefined || String(value).trim() === '') continue;
    set(
      key as EnvironmentFieldKey,
      typeof value === 'number' ? value : value.trim(),
      'user-entered',
    );
  }
  for (const key of options.exclude ?? []) delete fields[key];
  return { schemaVersion: 1, fields, warnings };
}

/** Serializes the environment for export. Overrides keep the `user-entered` source. */
export function exportEnvironmentJson(info: EnvironmentInfo): string {
  return JSON.stringify(info, null, 2);
}
