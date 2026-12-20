import { type WarPivotGridStatePayload, type WarPivotGridStateEnvelope, STATE_SCHEMA_VERSION, WarPivotGridStateError } from './pivot-state-types.js';
import { envelope, clone } from './pivot-state-slices.js';

// migrations

type Migration = (state: WarPivotGridStatePayload) => WarPivotGridStatePayload;

const migrations = new Map<
  string,
  { from: number; to: number; fn: Migration }
>();


export function registerStateMigration(
  from: number,
  to: number,
  fn: Migration,
): void {
  migrations.set(`${from}>${to}`, { from, to, fn });
}


/** Sequential steps from `from` to `to`; the first missing step is reported. */
export function getMigrationPath(
  from: number,
  to: number,
): { steps: [number, number][]; gap?: number } {
  const steps: [number, number][] = [];
  let v = from;
  while (v < to) {
    const next = [...migrations.values()]
      .filter((m) => m.from === v)
      .sort((a, b) => a.to - b.to)[0];
    if (!next) return { steps, gap: v };
    steps.push([next.from, next.to]);
    v = next.to;
  }
  return { steps };
}


export function migrateState(
  env: WarPivotGridStateEnvelope,
  target = STATE_SCHEMA_VERSION,
): { envelope: WarPivotGridStateEnvelope; steps: [number, number][] } {
  const path = getMigrationPath(env.schemaVersion, target);
  if (path.gap !== undefined)
    throw new WarPivotGridStateError(
      'migration-gap',
      `No migration from schema version ${path.gap} towards ${target}.`,
    );
  let payload = clone(env.payload);
  for (const [f, t] of path.steps) {
    const m = migrations.get(`${f}>${t}`);
    if (m) payload = m.fn(clone(payload));
  }
  return {
    envelope: {
      ...env,
      schemaVersion: path.steps.length ? target : env.schemaVersion,
      payload,
    },
    steps: path.steps,
  };
}
