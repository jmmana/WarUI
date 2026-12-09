import { astVersion } from './query-ast.js';

/** Returned when a step in the chain is not registered. Never accompanied by a partial result. */
export const MIGRATION_MISSING = 'MIGRATION_MISSING' as const;
export const UNSUPPORTED_VERSION = 'UNSUPPORTED_VERSION' as const;
export const UNKNOWN_NODE_KIND = 'UNKNOWN_NODE_KIND' as const;

export const currentAstVersion = astVersion;

export interface MigrationStep {
  readonly from: number;
  readonly to: number;
  /** Must be pure: return a new value, never mutate the input. */
  readonly migrate: (ast: Record<string, unknown>) => { ast: Record<string, unknown>; warnings?: string[] };
}

export interface MigrationReport {
  readonly steps: readonly { from: number; to: number; before: unknown; after: unknown }[];
  readonly warnings: readonly string[];
}

export type MigrationResult =
  | { readonly ok: true; readonly ast: Record<string, unknown>; readonly report: MigrationReport }
  | {
      readonly ok: false;
      readonly code: typeof MIGRATION_MISSING | typeof UNSUPPORTED_VERSION;
      readonly message: string;
      readonly supportedVersions: readonly [number, number];
    };

export interface MigrationRegistry {
  readonly registerMigration: (step: MigrationStep) => void;
  readonly migrateQuery: (input: unknown) => MigrationResult;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** Registry of chained migrations. Chains run in strict ascending order, one version at a time. No downgrades. */
export function createMigrationRegistry(current: number = currentAstVersion, oldest = 1): MigrationRegistry {
  const steps = new Map<number, MigrationStep>();
  const range = [oldest, current] as const;
  return {
    registerMigration(step) {
      if (step.to !== step.from + 1) throw new RangeError('migrations must advance exactly one version');
      if (steps.has(step.from)) throw new RangeError(`migration from v${step.from} already registered`);
      steps.set(step.from, step);
    },
    migrateQuery(input) {
      if (!isRecord(input) || typeof input.v !== 'number' || !Number.isInteger(input.v))
        return { ok: false, code: UNSUPPORTED_VERSION, message: 'v must be an integer', supportedVersions: range };
      if (input.v > current)
        return {
          ok: false,
          code: UNSUPPORTED_VERSION,
          message: `v${input.v} is newer than the supported range ${oldest}-${current}`,
          supportedVersions: range,
        };
      let ast: Record<string, unknown> = input;
      const report: { from: number; to: number; before: unknown; after: unknown }[] = [];
      const warnings: string[] = [];
      for (let v = input.v; v < current; v++) {
        const step = steps.get(v);
        if (!step)
          return { ok: false, code: MIGRATION_MISSING, message: `no migration from v${v} to v${v + 1}`, supportedVersions: range };
        const before = structuredClone(ast);
        const out = step.migrate(structuredClone(ast));
        ast = { ...out.ast, v: v + 1 };
        warnings.push(...(out.warnings ?? []));
        report.push({ from: v, to: v + 1, before, after: structuredClone(ast) });
      }
      return { ok: true, ast, report: { steps: report, warnings } };
    },
  };
}

const defaultRegistry = createMigrationRegistry();
export const registerMigration = defaultRegistry.registerMigration;
export const migrateQuery = defaultRegistry.migrateQuery;

const knownKeys = new Set(['v', 'sort', 'filter', 'group', 'page']);

export type VersionCheck =
  | { readonly ok: true }
  | {
      readonly ok: false;
      readonly code: typeof UNSUPPORTED_VERSION | typeof UNKNOWN_NODE_KIND;
      readonly path: string;
      readonly message: string;
      readonly supportedVersions: readonly number[];
    };

/** Fail-closed gate: a newer or non-numeric version, or an unknown property, is refused rather than guessed. */
export function checkAstVersion(
  input: unknown,
  supportedVersions: readonly number[] = [astVersion],
): VersionCheck {
  const refuse = (code: 'UNSUPPORTED_VERSION' | 'UNKNOWN_NODE_KIND', path: string, message: string): VersionCheck => ({
    ok: false,
    code,
    path,
    message,
    supportedVersions,
  });
  if (!isRecord(input)) return refuse(UNSUPPORTED_VERSION, '', 'expected an object');
  if (typeof input.v !== 'number' || !supportedVersions.includes(input.v))
    return refuse(
      UNSUPPORTED_VERSION,
      '/v',
      `version ${JSON.stringify(input.v) ?? 'missing'} is not supported; supported: ${supportedVersions.join(', ')}`,
    );
  for (const key of Object.keys(input))
    if (!knownKeys.has(key)) return refuse(UNKNOWN_NODE_KIND, `/${key}`, `unknown node "${key}"`);
  return { ok: true };
}

/** Grid behavior on refusal: keep the previous rows or clear them. Never show a less-filtered result. */
export type OnVersionMismatch = 'keep-previous' | 'clear';
export function rowsAfterRefusal<T>(previous: readonly T[], policy: OnVersionMismatch = 'clear'): readonly T[] {
  return policy === 'keep-previous' ? previous : [];
}
