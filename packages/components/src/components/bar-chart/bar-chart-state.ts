/** Pure helpers for `war-bar-chart` state: serialize, validate, URL, diff, store. */
import type { WarBarChartState } from './bar-chart-types.js';

export const stateSlices = [
  'viewport',
  'drill',
  'hidden',
  'selected',
  'orientation',
  'table',
] as const;
export type WarBarChartStateSlice = (typeof stateSlices)[number];

export interface WarBarChartStateEnvelope {
  v: number;
  chartId?: string;
  savedAt?: number;
  state: WarBarChartState;
}

/** One migration step per source version: `{1: (state) => newState}`. */
export type WarBarChartStateMigrations = Record<
  number,
  (state: Record<string, unknown>) => Record<string, unknown>
>;

export interface WarBarChartSanitizeReport {
  state: WarBarChartState;
  dropped: string[];
}

const strings = (value: unknown) =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

const valid: Record<WarBarChartStateSlice, (value: unknown) => boolean> = {
  viewport: (value) => {
    const view = value as { start?: unknown; end?: unknown } | null;
    return (
      Number.isFinite(view?.start) &&
      Number.isFinite(view?.end) &&
      (view!.start as number) >= 0 &&
      (view!.end as number) > (view!.start as number)
    );
  },
  drill: strings,
  hidden: strings,
  selected: strings,
  orientation: (value) => value === 'vertical' || value === 'horizontal',
  table: (value) => typeof value === 'boolean',
};

/** Keeps the known, well-typed slices and reports everything else. */
export function validateState(input: unknown): WarBarChartSanitizeReport {
  const state: Record<string, unknown> = {};
  const dropped: string[] = [];
  const source =
    input && typeof input === 'object' ? Object.entries(input) : [];
  for (const [key, value] of source) {
    if (value === undefined) continue;
    const check = Object.hasOwn(valid, key)
      ? valid[key as WarBarChartStateSlice]
      : undefined;
    if (check?.(value)) state[key] = value;
    else dropped.push(key);
  }
  return { state: state as WarBarChartState, dropped };
}

export function serializeState(
  state: WarBarChartState,
  options: { v?: number; chartId?: string; savedAt?: number } = {},
): string {
  return JSON.stringify({ ...options, v: options.v ?? 1, state });
}

/** Runs the migration steps from the envelope version upwards. */
export function migrateState(
  envelope: WarBarChartStateEnvelope,
  migrations: WarBarChartStateMigrations = {},
  onMigrate?: (from: number, to: number) => void,
): WarBarChartStateEnvelope {
  let { v } = envelope;
  let state = envelope.state as Record<string, unknown>;
  while (Object.hasOwn(migrations, v)) {
    state = migrations[v]!(state);
    onMigrate?.(v, v + 1);
    v += 1;
  }
  return { ...envelope, v, state: state as WarBarChartState };
}

/** Throws a readable error for text that is not a state envelope. */
export function deserializeState(
  text: string,
  options: {
    chartId?: string;
    migrations?: WarBarChartStateMigrations;
    strict?: boolean;
    onMigrate?: (from: number, to: number) => void;
  } = {},
): WarBarChartSanitizeReport {
  let envelope: WarBarChartStateEnvelope;
  try {
    envelope = JSON.parse(text) as WarBarChartStateEnvelope;
  } catch {
    throw new Error('Saved state is not valid JSON');
  }
  if (typeof envelope?.v !== 'number' || typeof envelope.state !== 'object')
    throw new Error('Saved state needs a numeric "v" and a "state" object');
  if (
    options.chartId &&
    envelope.chartId &&
    envelope.chartId !== options.chartId
  )
    throw new Error(`Saved state belongs to chart "${envelope.chartId}"`);
  const report = validateState(
    migrateState(envelope, options.migrations, options.onMigrate).state,
  );
  if (options.strict && report.dropped.length)
    throw new Error(`Invalid saved slices: ${report.dropped.join(', ')}`);
  return report;
}

const short: Record<WarBarChartStateSlice, string> = {
  viewport: 'zoom',
  drill: 'drill',
  hidden: 'hide',
  selected: 'sel',
  orientation: 'or',
  table: 'table',
};

/** Readable query parameters such as `bc.hide=Costs&bc.zoom=0..6`. */
export function stateToUrlParams(
  state: WarBarChartState,
  options: { prefix?: string; slices?: readonly string[] } = {},
): URLSearchParams {
  const prefix = options.prefix ?? 'bc.';
  const params = new URLSearchParams();
  for (const slice of stateSlices) {
    const value = state[slice];
    if (value === undefined || options.slices?.includes(slice) === false)
      continue;
    if (Array.isArray(value)) {
      for (const item of value) params.append(prefix + short[slice], item);
    } else if (typeof value === 'object')
      params.set(prefix + short[slice], `${value.start}..${value.end}`);
    else params.set(prefix + short[slice], String(value));
  }
  return params;
}

export function urlParamsToState(
  search: string | URLSearchParams,
  options: { prefix?: string } = {},
): WarBarChartState {
  const prefix = options.prefix ?? 'bc.';
  const params = new URLSearchParams(search);
  const token = params.get(`${prefix}s`);
  if (token) return decodeStateToken(token);
  const state: Record<string, unknown> = {};
  for (const slice of stateSlices) {
    const all = params.getAll(prefix + short[slice]);
    if (!all.length) continue;
    if (slice === 'viewport') {
      const [start, end] = all[0]!.split('..').map(Number);
      state[slice] = { start, end };
    } else if (slice === 'table') state[slice] = all[0] === 'true';
    else state[slice] = slice === 'orientation' ? all[0] : all;
  }
  return validateState(state).state;
}

/** URL-safe base64 of the state. */
export function encodeStateToken(state: WarBarChartState): string {
  const bytes = new TextEncoder().encode(JSON.stringify(state));
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
}

export function decodeStateToken(token: string): WarBarChartState {
  try {
    const raw = atob(token.replaceAll('-', '+').replaceAll('_', '/'));
    const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0));
    return validateState(JSON.parse(new TextDecoder().decode(bytes))).state;
  } catch {
    return {};
  }
}

const canonical = (value: unknown) =>
  JSON.stringify(Array.isArray(value) ? [...value].sort() : (value ?? null));

export type WarBarChartStateDiff = Partial<
  Record<WarBarChartStateSlice, { from: unknown; to: unknown }>
>;

/** Slices that differ. Order of hidden and selected lists is ignored. */
export function diffState(
  from: WarBarChartState,
  to: WarBarChartState,
): WarBarChartStateDiff {
  const diff: WarBarChartStateDiff = {};
  for (const slice of stateSlices) {
    const same =
      slice === 'drill'
        ? JSON.stringify(from[slice]) === JSON.stringify(to[slice])
        : canonical(from[slice]) === canonical(to[slice]);
    if (!same) diff[slice] = { from: from[slice], to: to[slice] };
  }
  return diff;
}

export const isStateEqual = (a: WarBarChartState, b: WarBarChartState) =>
  Object.keys(diffState(a, b)).length === 0;

export interface WarBarChartStateStore {
  getState(): WarBarChartState;
  setState(patch: WarBarChartState): void;
  subscribe(listener: (state: WarBarChartState) => void): () => void;
}

/** A tiny store that several charts can share. */
export function createChartStateStore(
  initial: WarBarChartState = {},
): WarBarChartStateStore {
  let state = initial;
  const listeners = new Set<(state: WarBarChartState) => void>();
  return {
    getState: () => state,
    setState(patch) {
      const next = { ...state, ...patch };
      if (isStateEqual(state, next)) return;
      state = next;
      for (const listener of [...listeners]) listener(state);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}
