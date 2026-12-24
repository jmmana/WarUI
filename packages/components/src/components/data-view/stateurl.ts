/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewState, WarDataViewStateSlice } from './state.js';
import { applyColumnRules } from './statelayout.js';

export interface WarDataViewUrlSyncOptions {
  paramPrefix?: string;
  include?: WarDataViewStateSlice[];
  historyMode?: 'replace' | 'push';
  encode?: (state: WarDataViewState) => string;
  decode?: (text: string) => unknown;
}

export interface WarDataViewStateValidation {
  allowedColumns?: string[];
  maxPageSize?: number;
  maxSearchLength?: number;
  validate?: (state: WarDataViewState) => boolean | string;
}

type Host = any;
const watching = new WeakSet<object>();
const applying = new WeakSet<object>();

const defaultEncode = (state: WarDataViewState): string =>
  JSON.stringify(state);
const defaultDecode = (text: string): unknown => JSON.parse(text);

/** Drops untrusted parts of a state; returns the cleaned state and the reasons. */
export function handleValidateState(
  host: Host,
  input: unknown,
): { state?: WarDataViewState; reasons: string[] } {
  const rules: WarDataViewStateValidation = host.stateOptions?.validation ?? {};
  const reasons: string[] = [];
  if (!input || typeof input !== 'object' || (input as any).v !== 1)
    return { reasons: ['unsupported or malformed state'] };
  const state = computeStateForValidateState(host, input, reasons);
  if (rules.validate) {
    const verdict = rules.validate(state);
    if (verdict !== true && verdict !== undefined)
      return {
        reasons: [
          ...reasons,
          typeof verdict === 'string' ? verdict : 'rejected by validate',
        ],
      };
  }
  return { state, reasons };
}

export const validateState = handleValidateState;

/** Computes state for validate state for validateState. */
function computeStateForValidateState(host: Host, input: object, reasons: string[]) {
  const rules: WarDataViewStateValidation = host.stateOptions?.validation ?? {};
  const state = structuredClone(input) as WarDataViewState;
  if (Array.isArray(state.layout?.columns))
    reasons.push(...applyColumnRules(host, state.layout.columns, rules.allowedColumns));
  if (rules.allowedColumns) {
    const ok = new Set(rules.allowedColumns);
    if (state.sort) {
      const kept = state.sort.filter((entry) => ok.has(entry.field));
      if (kept.length !== state.sort.length)
        reasons.push('sort on a column that is not allowed');
      state.sort = kept;
    }
    if (state.grouping) {
      const kept = state.grouping.groupBy.filter((field) => ok.has(field));
      if (kept.length !== state.grouping.groupBy.length)
        reasons.push('grouping on a column that is not allowed');
      state.grouping.groupBy = kept;
    }
  }
  if (rules.maxPageSize &&
    state.page &&
    (!Number.isFinite(state.page.pageSize) ||
      state.page.pageSize > rules.maxPageSize ||
      state.page.pageSize < 1)) {
    reasons.push(`pageSize above ${rules.maxPageSize}`);
    delete state.page;
  }
  const limit = rules.maxSearchLength ?? 500;
  if (state.filters && String(state.filters.search ?? '').length > limit) {
    reasons.push('search text too long');
    state.filters.search = String(state.filters.search).slice(0, limit);
  }
  return state;
}

/** Applies untrusted state after validation; rejected input fires war-state-rejected. */
export function applyUntrusted(
  host: Host,
  input: unknown,
  include?: WarDataViewStateSlice[],
): boolean {
  const { state, reasons } = validateState(host, input);
  if (reasons.length) host.emit('state-rejected', { reasons });
  if (!state) return false;
  dataViewFeatures.setState?.(host, state, { include });
  return true;
}

function readParam(host: Host): unknown {
  const options: WarDataViewUrlSyncOptions = host.stateOptions?.urlSync ?? {};
  const prefix = options.paramPrefix ?? 'dv.';
  const raw = new URLSearchParams(location.search).get(`${prefix}state`);
  if (!raw) return undefined;
  try {
    return (options.decode ?? defaultDecode)(raw);
  } catch {
    host.emit('state-rejected', { reasons: ['malformed URL state'] });
    return undefined;
  }
}

/** Writes the state into the query string and returns the new URL. */
export function writeUrl(host: Host): string {
  const options: WarDataViewUrlSyncOptions = host.stateOptions?.urlSync ?? {};
  const prefix = options.paramPrefix ?? 'dv.';
  const state = dataViewFeatures.getState!(host, {
    include: options.include ?? [
      'sort',
      'filters',
      'grouping',
      'page',
      'layout',
    ],
  });
  const url = new URL(location.href);
  url.searchParams.set(
    `${prefix}state`,
    (options.encode ?? defaultEncode)(state),
  );
  const method = options.historyMode === 'push' ? 'pushState' : 'replaceState';
  history[method](history.state, '', url);
  host.emit('url-state-change', { url: url.toString(), state });
  return url.toString();
}

/** First call reads the URL; later changes write it. popstate re-applies. */
export function syncUrl(host: Host, changed: string[]): void {
  const options: WarDataViewUrlSyncOptions = host.stateOptions?.urlSync ?? {};
  if (!watching.has(host)) {
    watching.add(host);
    const incoming = readParam(host);
    if (incoming !== undefined) {
      applying.add(host);
      applyUntrusted(host, incoming, options.include);
      queueMicrotask(() => applying.delete(host));
    }
    window.addEventListener('popstate', () => {
      applying.add(host);
      const next = readParam(host);
      if (next !== undefined) applyUntrusted(host, next, options.include);
      queueMicrotask(() => applying.delete(host));
    });
    return;
  }
  if (!changed.length || applying.has(host)) return;
  const wanted = options.include ?? [
    'sort',
    'filters',
    'grouping',
    'page',
    'layout',
  ];
  if (changed.some((slice) => wanted.includes(slice as never))) writeUrl(host);
}

registerDataViewFeatures({ syncUrl, writeUrl, validateState, applyUntrusted });
