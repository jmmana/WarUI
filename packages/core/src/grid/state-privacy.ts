import { serializeState, type GridStateSnapshot } from './grid-state-kit.js';
import type { StateStorageAdapter } from './state-storage.js';

export type StateDestination = 'local' | 'server' | 'url' | 'export' | 'view';

export interface PrivacyRules {
  /** 'remove' drops the filter, 'placeholder' keeps the operator and replaces the operand with a non-reversible marker. false keeps values. */
  readonly redactFilterValues?: 'remove' | 'placeholder' | false;
  readonly excludeQuickFilter?: boolean;
  readonly excludeSelection?: boolean;
}
export interface PrivacyPolicy extends PrivacyRules {
  /** Columns marked sensitive (column.sensitive). */
  readonly sensitiveColumns: readonly string[];
  readonly perDestination?: Partial<Record<StateDestination, PrivacyRules | false>>;
  /** Runs last and can only remove data. Adding anything throws. */
  readonly stateSanitizer?: (state: GridStateSnapshot) => GridStateSnapshot;
}

export const redactedMarker = '[redacted]';

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const subset = (before: unknown, after: unknown): boolean => {
  if (!isObj(after)) return !isObj(before) ? JSON.stringify(before) === JSON.stringify(after) : false;
  if (!isObj(before)) return false;
  if (Array.isArray(after)) return Array.isArray(before) && after.every((item) => (before as unknown[]).some((b) => subset(b, item)));
  return Object.entries(after).every(([k, v]) => v === undefined || (k in before && subset(before[k], v)));
};

function maskOperand(value: unknown): unknown {
  if (isObj(value) && !Array.isArray(value)) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, k === 'op' || k === 'operator' || k === 'type' ? v : maskOperand(v)]));
  if (Array.isArray(value)) return value.map(maskOperand);
  return redactedMarker;
}

/** Pure: returns a new state. Applied after serialization and before any adapter receives data (see withPrivacy). */
export function redactState(state: GridStateSnapshot, policy: PrivacyPolicy, destination: StateDestination = 'local'): GridStateSnapshot {
  const override = policy.perDestination?.[destination];
  const rules: PrivacyRules = override === false ? {} : { ...policy, ...(override ?? {}) };
  const out: Record<string, unknown> = JSON.parse(JSON.stringify(state)) as Record<string, unknown>;
  const sensitive = new Set(policy.sensitiveColumns);
  const filter = out.filter as { model: Record<string, unknown>; quickFilterText?: string } | undefined;
  if (filter) {
    if (rules.redactFilterValues) {
      for (const col of Object.keys(filter.model))
        if (sensitive.has(col)) {
          if (rules.redactFilterValues === 'remove') delete filter.model[col];
          else filter.model[col] = maskOperand(filter.model[col]);
        }
    }
    if (rules.excludeQuickFilter) delete filter.quickFilterText;
  }
  if (rules.excludeSelection) delete out.selection;
  let result = out as unknown as GridStateSnapshot;
  if (policy.stateSanitizer) {
    const sanitized = policy.stateSanitizer(JSON.parse(JSON.stringify(result)) as GridStateSnapshot);
    if (!subset(result, sanitized)) throw new TypeError('stateSanitizer may only remove data, never add or change it');
    result = sanitized;
  }
  return result;
}

/** Wraps an adapter so every saved payload is redacted first. Adapters cannot bypass it; non-state payloads are refused. */
export function withPrivacy(adapter: StateStorageAdapter, policy: PrivacyPolicy, destination: StateDestination): StateStorageAdapter {
  return {
    ...adapter,
    save(key, value) {
      let parsed: GridStateSnapshot;
      try {
        parsed = JSON.parse(value) as GridStateSnapshot;
      } catch {
        return Promise.reject(new TypeError('privacy wrapper only stores JSON state'));
      }
      return adapter.save(key, serializeState(redactState(parsed, policy, destination)));
    },
  };
}
