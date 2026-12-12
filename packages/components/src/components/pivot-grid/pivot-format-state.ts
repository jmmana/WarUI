/** Saving, validating and migrating number formats and conditional rules. No DOM access. */
import type {
  WarPivotGridEmptyDisplay,
  WarPivotGridFormatOverride,
  WarPivotGridNumberFormat,
} from './pivot-format.js';
import type { WarPivotGridConditionalRule } from './pivot-rules.js';

export const FORMAT_STATE_VERSION = 1;

export interface WarPivotGridValueFormatState {
  format?: WarPivotGridNumberFormat;
  totalFormat?: WarPivotGridNumberFormat;
  grandTotalFormat?: WarPivotGridNumberFormat;
  emptyCellDisplay?: WarPivotGridEmptyDisplay;
}

/** Plain JSON: no functions. Predicates are registered ids. */
export interface WarPivotGridFormatState {
  version: number;
  locale?: string;
  defaultFormat?: WarPivotGridNumberFormat;
  emptyCellDisplay?: WarPivotGridEmptyDisplay;
  valueFormats: Record<string, WarPivotGridValueFormatState>;
  formatOverrides: readonly unknown[];
  conditionalRules: readonly unknown[];
}

export interface WarPivotGridFormatStateError {
  path: string;
  message: string;
}

export interface WarPivotGridFormatStateResult {
  ok: boolean;
  errors: readonly WarPivotGridFormatStateError[];
  /** Predicate ids the registry does not know. */
  unresolved: readonly string[];
}

export interface WarPivotGridFormatPersistence {
  adapter?: {
    getItem(key: string): string | null | Promise<string | null>;
    setItem(key: string, value: string): void | Promise<void>;
  };
  key?: string;
  autoSave?: boolean;
}

const RULE_TYPES = new Set(['threshold', 'colorScale', 'dataBar', 'iconSet']);

/** Upgrades older state shapes; deterministic and pure. */
export function migrateFormatState(input: unknown): unknown {
  if (!input || typeof input !== 'object') return input;
  const s = { ...(input as Record<string, unknown>) };
  const v = typeof s['version'] === 'number' ? (s['version']) : 0;
  if (v < 1) {
    if ('rules' in s && !('conditionalRules' in s)) {
      s['conditionalRules'] = s['rules'];
      delete s['rules'];
    }
    if ('formats' in s && !('valueFormats' in s)) {
      const f = s['formats'] as Record<string, unknown>;
      s['valueFormats'] = Object.fromEntries(
        Object.entries(f).map(([k, x]) => [k, { format: x }]),
      );
      delete s['formats'];
    }
    s['version'] = 1;
  }
  return s;
}

/** Checks a state; every problem is listed with its path. */
export function validateFormatState(
  state: unknown,
  predicates: ReadonlySet<string>,
): WarPivotGridFormatStateResult {
  const errors: WarPivotGridFormatStateError[] = [];
  const unresolved: string[] = [];
  const err = (path: string, message: string) => errors.push({ path, message });
  if (!state || typeof state !== 'object') {
    err('', 'the state must be an object');
    return { ok: false, errors, unresolved };
  }
  const s = state as Record<string, unknown>;
  if (s['version'] !== FORMAT_STATE_VERSION)
    err('version', `expected version ${FORMAT_STATE_VERSION}`);
  if (
    s['valueFormats'] !== undefined &&
    (typeof s['valueFormats'] !== 'object' || s['valueFormats'] === null)
  )
    err('valueFormats', 'must be an object');
  const rules = s['conditionalRules'];
  if (rules !== undefined && !Array.isArray(rules))
    err('conditionalRules', 'must be an array');
  (Array.isArray(rules) ? rules : []).forEach((r: unknown, i) => {
    const o = r as Record<string, unknown> | null;
    if (!o || typeof o !== 'object')
      return err(`conditionalRules[${i}]`, 'must be an object');
    if (!RULE_TYPES.has(String(o['type'])))
      err(
        `conditionalRules[${i}].type`,
        `unknown rule type "${String(o['type'])}"`,
      );
    const pid = o['predicateId'];
    if (typeof pid === 'string' && !predicates.has(pid)) unresolved.push(pid);
  });
  const ov = s['formatOverrides'];
  if (ov !== undefined && !Array.isArray(ov))
    err('formatOverrides', 'must be an array');
  (Array.isArray(ov) ? ov : []).forEach((r: unknown, i) => {
    const m = (r as { match?: { predicateId?: unknown } } | null)?.match;
    if (!m || typeof m !== 'object')
      return err(`formatOverrides[${i}].match`, 'is required');
    const pid = m.predicateId;
    if (typeof pid === 'string' && !predicates.has(pid)) unresolved.push(pid);
  });
  return { ok: errors.length === 0, errors, unresolved };
}

export function stripFunctions<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

export type { WarPivotGridConditionalRule, WarPivotGridFormatOverride };
