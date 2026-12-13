export type WarGridStateMigration = (
  state: Record<string, unknown>,
) => Record<string, unknown> | Promise<Record<string, unknown>>;

export interface WarGridLoadResult {
  readonly state: Record<string, unknown>;
  readonly trace: readonly string[];
  readonly error?: string;
}

/** Migrations are keyed by the version they upgrade FROM (n -> n+1). */
export async function loadVersionedState(
  stored: string,
  currentVersion: number,
  migrations: Readonly<Record<number, WarGridStateMigration>>,
  defaults: Record<string, unknown> = {},
): Promise<WarGridLoadResult> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch {
    return {
      state: { ...defaults },
      trace: [],
      error: 'Saved state is not valid JSON',
    };
  }
  if (typeof parsed !== 'object' || parsed === null) {
    return {
      state: { ...defaults },
      trace: [],
      error: 'Saved state is not an object',
    };
  }
  let state = structuredClone(parsed) as Record<string, unknown>;
  const raw = state.version;
  let version = typeof raw === 'number' ? raw : 1;
  if (version > currentVersion) {
    return {
      state: { ...defaults },
      trace: [],
      error: `State version ${version} is newer than supported version ${currentVersion}`,
    };
  }
  const trace: string[] = [];
  while (version < currentVersion) {
    const step = migrations[version];
    if (!step)
      return {
        state: { ...defaults },
        trace,
        error: `Missing migration from version ${version}`,
      };
    try {
      state = { ...(await step(state)), version: version + 1 };
    } catch (e) {
      return {
        state: { ...defaults },
        trace,
        error: `Migration ${version} -> ${version + 1} failed: ${e instanceof Error ? e.message : String(e)}`,
      };
    }
    trace.push(`${version} -> ${version + 1}`);
    version += 1;
  }
  return { state, trace };
}
