/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewState, WarDataViewStateSlice } from './state.js';
import { applyColumnRules } from './statelayout.js';
import { emitMessage } from './statesay.js';
import { applyFilterRules, applyNameRules, applyTypeRules, createCleanCopy } from './statevalidate.js';
import { getStateParams, setStateParams } from './stateurlparams.js';

export interface WarDataViewUrlSyncOptions {
  paramPrefix?: string;
  include?: WarDataViewStateSlice[];
  historyMode?: 'replace' | 'push';
  encode?: (state: WarDataViewState) => string;
  decode?: (text: string) => unknown;
  /** `params`: readable parameters such as `dv.sort=price.desc`, not one `dv.state`. */
  format?: 'state' | 'params';
  /** `push`: changes closer together than this share one history entry; 500 ms. */
  debounceMs?: number;
}

export interface WarDataViewStateValidation {
  allowedColumns?: string[];
  maxPageSize?: number;
  maxSearchLength?: number;
  validate?: (state: WarDataViewState) => boolean | string;
  /** How deep and how large a filter expression from outside may be: 20 levels and 1,000 parts unless set. */
  maxFilterDepth?: number;
  maxFilterNodes?: number;
  /** Refuses the whole state when any part of it is not allowed. */
  strict?: boolean;
}

type Host = any;
const watching = new WeakSet<object>();
const applying = new WeakSet<object>();
/** The state the view had before the address was read, and the address it last used. */
const starts = new WeakMap<object, WarDataViewState>();
const seen = new WeakMap<object, string>();

/** The path and the view's own parameters; the hash and other parameters are not its own. */
function getOwnAddress(host: Host): string {
  const prefix = host.stateOptions?.urlSync?.paramPrefix ?? 'dv.';
  const own = [...new URLSearchParams(location.search)].filter(([name]) => name.startsWith(prefix));
  return `${location.pathname}?${new URLSearchParams(own).toString()}`;
}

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
  if (!input || typeof input !== 'object' || (input as any).v !== 1) {
    const isNewer = Number((input as any)?.v) > 1;
    return { reasons: [isNewer ? 'made by a newer version' : 'unsupported or malformed state'] };
  }
  const state = computeStateForValidateState(host, input, reasons);
  if (rules.strict && reasons.length) return { reasons };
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
  const state = createCleanCopy(input) as WarDataViewState;
  applyTypeRules(state, reasons);
  applyNameRules(host, state, reasons);
  applyFilterRules(host, state, rules, reasons);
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
  applyPageSizeRules(state, rules.maxPageSize, reasons);
  const limit = rules.maxSearchLength ?? 500;
  if (state.filters && String(state.filters.search ?? '').length > limit) {
    reasons.push('search text too long');
    state.filters.search = String(state.filters.search).slice(0, limit);
  }
  return state;
}

/** A size above the maximum is lowered to it; one that is no size at all takes the page with it. */
function applyPageSizeRules(state: WarDataViewState, max: number | undefined, reasons: string[]): void {
  const size = state.page?.pageSize;
  if (size === undefined) return;
  if (!Number.isFinite(size) || size < 1) {
    reasons.push('pageSize is not a valid size');
    delete state.page;
  } else if (max && size > max) {
    reasons.push(`pageSize above ${max}`);
    state.page = { page: 1, pageSize: max };
  }
}

/** Applies untrusted state after validation; rejected input fires war-state-rejected. */
export function applyUntrusted(
  host: Host,
  input: unknown,
  include?: WarDataViewStateSlice[],
): boolean {
  const { state, reasons } = validateState(host, input);
  if (reasons.length) host.emit('state-rejected', { reasons });
  if (state) dataViewFeatures.setState?.(host, state, { include });
  if (reasons.length) emitMessage(host, 'linkRejected', 'Parts of the link could not be applied');
  return !!state;
}

function getUrlParam(host: Host): unknown {
  const options: WarDataViewUrlSyncOptions = host.stateOptions?.urlSync ?? {};
  const prefix = options.paramPrefix ?? 'dv.';
  const params = new URLSearchParams(location.search);
  const raw = params.get(`${prefix}state`);
  if (!raw && options.format !== 'params') return undefined;
  try {
    if (options.format === 'params') return getStateParams(params, prefix);
    return (options.decode ?? defaultDecode)(raw!);
  } catch {
    host.emit('state-rejected', { reasons: ['malformed URL state'] });
    return undefined;
  }
}

const getIncluded = (options: WarDataViewUrlSyncOptions): WarDataViewStateSlice[] =>
  options.include ?? ['sort', 'filters', 'grouping', 'page', 'layout'];

/** When each view last added a history entry. */
const pushed = new WeakMap<object, number>();

/** Writes the state into the query string and returns the new URL. */
export function setUrlState(host: Host): string {
  const options: WarDataViewUrlSyncOptions = host.stateOptions?.urlSync ?? {};
  const prefix = options.paramPrefix ?? 'dv.';
  const state = dataViewFeatures.getState!(host, { include: getIncluded(options) });
  const url = new URL(location.href);
  if (options.format === 'params') setStateParams(url.searchParams, prefix, state, starts.get(host));
  else url.searchParams.set(`${prefix}state`, (options.encode ?? defaultEncode)(state));
  const now = Date.now();
  // Quick changes in a row would flood the history: they rewrite the newest entry.
  const isPush = options.historyMode === 'push' && now - (pushed.get(host) ?? -Infinity) >= (options.debounceMs ?? 500);
  if (options.historyMode === 'push') pushed.set(host, now);
  history[isPush ? 'pushState' : 'replaceState'](history.state, '', url);
  seen.set(host, getOwnAddress(host));
  const href = url.toString();
  host.emit('url-state-change', { url: href, state, ...(href.length > 2000 ? { isLong: true } : {}) });
  return href;
}

/** The name 2.0.0 exported. */
export const writeUrl = setUrlState;

/** Applies what the address says; the changes this causes are not written back. */
function applyAddress(host: Host, input: unknown): void {
  applying.add(host);
  applyUntrusted(host, input, host.stateOptions?.urlSync?.include);
  void Promise.resolve(host.updateComplete).then(() => applying.delete(host));
}

/** Back and forward: the address wins over the view, and nothing is added to the history. */
function handleHistory(host: Host): void {
  const address = getOwnAddress(host);
  const before = seen.get(host)!;
  // Another route or a hash link is not about this view.
  const isElsewhere = address.split('?')[0] !== before.split('?')[0];
  if (isElsewhere || address === before || host.stateOptions?.persistence?.storage !== 'url') return;
  seen.set(host, address);
  const first = starts.get(host)!;
  const found = getUrlParam(host) as WarDataViewState | undefined;
  pushed.delete(host);
  // An entry that names nothing is the view as it was at the start.
  applyAddress(host, found && typeof found === 'object' ? { ...first, ...found } : first);
  emitMessage(host, 'viewUpdated', 'View updated');
}

/** Reads the address now and follows `popstate` while the view is on the page. */
function handleWatch(host: Host): void {
  const options: WarDataViewUrlSyncOptions = host.stateOptions?.urlSync ?? {};
  starts.set(host, dataViewFeatures.getState!(host, { include: getIncluded(options) }));
  seen.set(host, getOwnAddress(host));
  const onPop = (): void => handleHistory(host);
  window.addEventListener('popstate', onPop);
  host.addController?.({
    hostDisconnected: () => { window.removeEventListener('popstate', onPop); },
    hostConnected: () => { window.addEventListener('popstate', onPop); },
  });
  const incoming = getUrlParam(host);
  if (incoming !== undefined) applyAddress(host, incoming);
}

/** First call reads the URL; later changes write it. popstate re-applies. */
export function syncUrl(host: Host, changed: string[]): void {
  if (!watching.has(host)) {
    watching.add(host);
    handleWatch(host);
    return;
  }
  if (!changed.length || applying.has(host)) return;
  const wanted = getIncluded(host.stateOptions?.urlSync ?? {});
  if (changed.some((slice) => wanted.includes(slice as never))) setUrlState(host);
}

registerDataViewFeatures({ syncUrl, writeUrl: setUrlState, validateState, applyUntrusted });
