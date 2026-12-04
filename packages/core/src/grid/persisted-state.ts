export type PersistedSlice =
  'columns' | 'query' | 'selection' | 'viewport' | 'expandedGroups' | 'focus';

export interface PersistedColumn {
  readonly id: string;
  readonly width?: number;
  readonly hidden?: boolean;
}

export interface PersistedState {
  readonly version: number;
  readonly columns?: readonly PersistedColumn[];
  readonly query?: {
    readonly sort?: readonly {
      readonly columnId: string;
      readonly direction: 'asc' | 'desc';
    }[];
    readonly filter?: Readonly<Record<string, unknown>>;
  };
  readonly selection?: {
    readonly inclusive: boolean;
    readonly ids: readonly string[];
  };
  readonly viewport?: {
    readonly anchorRowId?: string;
    readonly offset: number;
  };
  readonly expandedGroups?: readonly string[];
  readonly focus?: { readonly rowId: string; readonly columnId: string };
}

export interface StatePersistOptions {
  /** Slices to export or import. Defaults to all except focus. */
  readonly include?: readonly PersistedSlice[];
}

export type StateMigration = (
  state: Record<string, unknown>,
) => Record<string, unknown>;

export interface ImportStateOptions extends StatePersistOptions {
  /** Current schema version. Defaults to CURRENT_STATE_VERSION. */
  readonly currentVersion?: number;
  /** Migrations keyed by the version they upgrade FROM (to version + 1). */
  readonly stateMigrations?: Readonly<Record<number, StateMigration>>;
  /** Column ids that exist; others are dropped with a warning. */
  readonly knownColumnIds?: ReadonlySet<string>;
  /** Row ids currently loaded; selected ids outside it are reported as deferred. */
  readonly loadedRowIds?: ReadonlySet<string>;
}

export interface ImportStateResult {
  /** The state to apply atomically in a single commit. */
  readonly state: PersistedState;
  readonly warnings: readonly string[];
  /** Versions that were migrated through, in order. */
  readonly migratedFrom: readonly number[];
  /** Selected ids that are not loaded yet; apply them when rows arrive. */
  readonly deferredSelection: readonly string[];
  /** Text for a polite live region. */
  readonly announcement: string;
}

export const CURRENT_STATE_VERSION = 2;

export class PersistedStateError extends Error {
  override name = 'PersistedStateError';
}

const DEFAULT_SLICES: readonly PersistedSlice[] = [
  'columns',
  'query',
  'selection',
  'viewport',
  'expandedGroups',
];

/** Exports the included slices as a plain, versioned object. */
export function exportPersistedState(
  source: Omit<PersistedState, 'version'>,
  options: StatePersistOptions & { readonly version?: number } = {},
): PersistedState {
  const include = new Set(options.include ?? DEFAULT_SLICES);
  const out: Record<string, unknown> = {
    version: options.version ?? CURRENT_STATE_VERSION,
  };
  for (const slice of include) {
    const value = (source as Record<string, unknown>)[slice];
    if (value !== undefined) out[slice] = value;
  }
  return out as unknown as PersistedState;
}

const stable = (value: unknown): string => {
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stable(v)}`).join(',')}}`;
  }
  return JSON.stringify(value) ?? 'null';
};

/** Stable FNV-1a hash of a persisted state, independent of key order. */
export function hashPersistedState(state: PersistedState): string {
  const text = stable(state);
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

/**
 * Validates, migrates and filters an imported state without side effects.
 * Throws PersistedStateError for invalid JSON or an unsupported (newer) version,
 * so a rejected import never changes the current state.
 */
export function importPersistedState(
  input: string | PersistedState | Record<string, unknown>,
  options: ImportStateOptions = {},
): ImportStateResult {
  const currentVersion = options.currentVersion ?? CURRENT_STATE_VERSION;
  let raw: unknown = input;
  if (typeof input === 'string') {
    try {
      raw = JSON.parse(input);
    } catch {
      throw new PersistedStateError('Invalid JSON: the state was not imported');
    }
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw))
    throw new PersistedStateError('State must be an object');
  let data = { ...(raw as Record<string, unknown>) };
  const version = data.version;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1)
    throw new PersistedStateError('State has no valid version');
  if (version > currentVersion)
    throw new PersistedStateError(
      `State version ${version} is newer than the supported version ${currentVersion}`,
    );
  const warnings: string[] = [];
  const migratedFrom: number[] = [];
  // Migrations run strictly in version order.
  for (let v = version; v < currentVersion; v++) {
    const migrate = options.stateMigrations?.[v];
    if (!migrate) {
      throw new PersistedStateError(`Missing migration from version ${v}`);
    }
    data = { ...migrate(data), version: v + 1 };
    migratedFrom.push(v);
  }
  const include = new Set(options.include ?? DEFAULT_SLICES);
  const state: Record<string, unknown> = { version: currentVersion };
  for (const slice of include) {
    if (data[slice] !== undefined) state[slice] = data[slice];
  }
  const known = options.knownColumnIds;
  if (known && Array.isArray(state.columns)) {
    state.columns = (state.columns as PersistedColumn[]).filter((column) => {
      if (known.has(column.id)) return true;
      warnings.push(`Dropped unknown column "${column.id}"`);
      return false;
    });
  }
  if (known && state.query && typeof state.query === 'object') {
    const query = state.query as NonNullable<PersistedState['query']>;
    if (query.sort) {
      state.query = {
        ...query,
        sort: query.sort.filter((entry) => {
          if (known.has(entry.columnId)) return true;
          warnings.push(`Dropped sort on unknown column "${entry.columnId}"`);
          return false;
        }),
      };
    }
  }
  const selection = state.selection as PersistedState['selection'];
  const deferredSelection =
    selection && options.loadedRowIds
      ? selection.ids.filter((id) => !options.loadedRowIds?.has(id))
      : [];
  if (migratedFrom.length)
    warnings.push(
      `Migrated saved state from version ${version} to ${currentVersion}`,
    );
  const result = state as unknown as PersistedState;
  return {
    state: result,
    warnings,
    migratedFrom,
    deferredSelection,
    announcement: `View loaded: ${selection?.ids.length ?? 0} selected row(s)`,
  };
}
