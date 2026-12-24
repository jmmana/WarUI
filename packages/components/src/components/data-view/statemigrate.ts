/** What happens to a stored view of another version, and how a store failure is said. */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import type { WarDataViewState } from './state.js';
import type { WarDataViewPersistence } from './statepersist.js';

type Host = any;

export interface WarDataViewStateEnvelope {
  version: number;
  /** The key it was saved under, to refuse another view's state. */
  key?: string;
  state: WarDataViewState;
}

/** Emits `war-persist-error`. */
export function handlePersistError(host: Host, phase: string, error: unknown): void {
  host.emit('persist-error', {
    phase,
    message: error instanceof Error ? error.message : String(error),
  });
}

/** The state `migrate` makes of an old one; nothing when there is none or it fails. */
export function createMigratedState(
  host: Host,
  config: WarDataViewPersistence,
  raw: WarDataViewStateEnvelope,
  current: number,
): WarDataViewState | undefined {
  if (!config.migrate) return undefined;
  const from = raw.version ?? 1;
  try {
    const state = config.migrate(raw.state, from);
    if (!state) throw new Error('migrate returned nothing');
    host.emit('state-migrated', { from, to: current });
    return state;
  } catch (error) {
    handlePersistError(host, 'migrate', error);
    return undefined;
  }
}

/** Keeps the slices of an old state that still have the shape a view applies. */
export function createCompatibleState(old: WarDataViewState): WarDataViewState {
  type Value = { keys?: unknown; page?: unknown; pageSize?: unknown } | undefined;
  const isObject = (value: unknown): boolean => !!value && typeof value === 'object' && !Array.isArray(value);
  const fits: Partial<Record<string, (value: Value) => boolean>> = {
    v: () => true,
    schemaVersion: () => true,
    sort: (value) => Array.isArray(value),
    selection: (value) => Array.isArray(value?.keys),
    page: (value) => Number.isFinite(value?.page) && Number.isFinite(value?.pageSize),
  };
  return Object.fromEntries(
    Object.entries(old ?? {}).filter(([slice, value]) => (fits[slice] ?? isObject)(value as Value)),
  ) as unknown as WarDataViewState;
}

