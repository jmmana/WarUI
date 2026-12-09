import { stateSchemaVersion, type GridStateSnapshot } from './grid-state-kit.js';

export interface StateVersionMigration { readonly from: number; readonly to: number; readonly migrate: (state: Record<string, unknown>) => Record<string, unknown> }
export interface MigrationTraceEntry { readonly from: number; readonly to: number; readonly step: 'migration' | 'columnRename' }
export type MigrateStateResult =
  | { readonly ok: true; readonly state: GridStateSnapshot; readonly trace: readonly MigrationTraceEntry[]; readonly applied: boolean }
  | { readonly ok: false; readonly error: string; readonly trace: readonly MigrationTraceEntry[] };

export interface StateMigrationsOptions {
  readonly currentVersion?: number;
  /** Old column id to new column id, applied to every slice that references columns. */
  readonly columnRenameMap?: Readonly<Record<string, string>>;
  readonly onStateMigrated?: (result: { readonly from: number; readonly to: number; readonly state: GridStateSnapshot }) => void;
  /** Re-emit the migrated state to persistence once, so the upgrade happens only one time. */
  readonly persistAfterMigration?: boolean;
  readonly persist?: (state: GridStateSnapshot) => void;
}

const rename = (map: Readonly<Record<string, string>>, id: string) => map[id] ?? id;

function renameColumns(state: Record<string, unknown>, map: Readonly<Record<string, string>>): Record<string, unknown> {
  const s = structuredClone(state) as Record<string, unknown> & {
    columns?: { id: string }[]; sort?: { colId: string }[]; filter?: { model: Record<string, unknown> };
    grouping?: string[]; aggregation?: Record<string, string>; pivot?: { pivotColumns: string[]; valueColumns: string[] };
    pinning?: { columns: { left: string[]; right: string[] } };
  };
  s.columns?.forEach((c) => { c.id = rename(map, c.id); });
  s.sort?.forEach((c) => { c.colId = rename(map, c.colId); });
  if (s.filter) s.filter.model = Object.fromEntries(Object.entries(s.filter.model).map(([k, v]) => [rename(map, k), v]));
  if (s.grouping) s.grouping = s.grouping.map((c) => rename(map, c));
  if (s.aggregation) s.aggregation = Object.fromEntries(Object.entries(s.aggregation).map(([k, v]) => [rename(map, k), v]));
  if (s.pivot) { s.pivot.pivotColumns = s.pivot.pivotColumns.map((c) => rename(map, c)); s.pivot.valueColumns = s.pivot.valueColumns.map((c) => rename(map, c)); }
  if (s.pinning) { s.pinning.columns.left = s.pinning.columns.left.map((c) => rename(map, c)); s.pinning.columns.right = s.pinning.columns.right.map((c) => rename(map, c)); }
  return s;
}

/** Pure, ascending, atomic migrations. A missing step fails the whole migration and nothing is applied. */
export function createStateMigrations(options: StateMigrationsOptions = {}) {
  const current = options.currentVersion ?? stateSchemaVersion;
  const steps = new Map<number, StateVersionMigration>();
  return {
    registerStateMigration(step: StateVersionMigration): void {
      if (step.to !== step.from + 1) throw new RangeError('migrations advance exactly one version');
      if (steps.has(step.from)) throw new RangeError(`migration from v${step.from} already registered`);
      steps.set(step.from, step);
    },
    migrateState(input: unknown, config: { readonly dryRun?: boolean } = {}): MigrateStateResult {
      if (typeof input !== 'object' || input === null) return { ok: false, error: 'state must be an object', trace: [] };
      let state = structuredClone(input) as Record<string, unknown>;
      const meta = (state.meta ?? {}) as { schemaVersion?: number };
      const from = typeof meta.schemaVersion === 'number' ? meta.schemaVersion : 0;
      if (from > current) return { ok: false, error: `schema ${from} is newer than ${current}; no downgrade exists`, trace: [] };
      const trace: MigrationTraceEntry[] = [];
      for (let v = from; v < current; v++) {
        const step = steps.get(v);
        if (!step) return { ok: false, error: `missing migration from v${v} to v${v + 1}`, trace };
        state = { ...step.migrate(structuredClone(state)), meta: { ...(state.meta as object), schemaVersion: v + 1 } };
        trace.push({ from: v, to: v + 1, step: 'migration' });
      }
      if (options.columnRenameMap && Object.keys(options.columnRenameMap).length) {
        const renamed = renameColumns(state, options.columnRenameMap);
        if (JSON.stringify(renamed) !== JSON.stringify(state)) trace.push({ from: current, to: current, step: 'columnRename' });
        state = renamed;
      }
      const migrated = from < current || trace.some((t) => t.step === 'columnRename');
      const result = state as unknown as GridStateSnapshot;
      if (!config.dryRun && migrated) {
        options.onStateMigrated?.({ from, to: current, state: result });
        if (options.persistAfterMigration) options.persist?.(result);
      }
      return { ok: true, state: result, trace, applied: !config.dryRun && migrated };
    },
  };
}
