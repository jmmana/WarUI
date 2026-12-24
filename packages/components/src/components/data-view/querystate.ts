import type {
  WarDataViewFilterExpression,
  WarDataViewSortDescriptor,
} from './types.js';
import type { WarDataViewFacetValue } from './facets.js';

export interface WarDataViewQueryState {
  v: 1;
  sort: WarDataViewSortDescriptor[];
  search: string;
  scope: string;
  facets: Record<string, WarDataViewFacetValue>;
  expression?: WarDataViewFilterExpression;
}
export interface WarDataViewUrlSync {
  enabled?: boolean;
  paramPrefix?: string;
  mode?: 'push' | 'replace';
}

export function serializeQueryState(
  state: WarDataViewQueryState,
  prefix = 'dv.',
): string {
  const params = new URLSearchParams();
  params.set(`${prefix}state`, JSON.stringify(state));
  return params.toString();
}

/** Parses a query string; returns null for missing, tampered or version-mismatched state. */
export function parseQueryState(
  search: string,
  prefix = 'dv.',
): WarDataViewQueryState | null {
  const raw = new URLSearchParams(search).get(`${prefix}state`);
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<WarDataViewQueryState>;
    if (!value || typeof value !== 'object' || value.v !== 1) {
      console.warn('WarDataView: ignoring query state with unknown version');
      return null;
    }
    return {
      v: 1,
      sort: Array.isArray(value.sort)
        ? value.sort.filter(
            (s) =>
              typeof s?.field === 'string' &&
              (s.direction === 'asc' || s.direction === 'desc'),
          )
        : [],
      search:
        typeof value.search === 'string' ? value.search.slice(0, 500) : '',
      scope: typeof value.scope === 'string' ? value.scope : '',
      facets:
        value.facets && typeof value.facets === 'object' ? value.facets : {},
      expression: value.expression,
    };
  } catch {
    console.warn('WarDataView: ignoring malformed query state');
    return null;
  }
}

/** Writes the query state into the address bar, keeping the parameters of others. */
export function setQueryUrl(
  sync: { mode?: string; paramPrefix?: string },
  state: WarDataViewQueryState,
): void {
  const prefix = sync.paramPrefix ?? 'dv.';
  const params = new URLSearchParams(location.search);
  for (const key of [...params.keys()])
    if (key.startsWith(prefix)) params.delete(key);
  const hasState =
    state.sort.length ||
    state.search ||
    state.scope ||
    Object.keys(state.facets).length ||
    state.expression;
  const query = hasState
    ? [params.toString(), serializeQueryState(state, prefix)]
        .filter(Boolean)
        .join('&')
    : params.toString();
  const url = `${location.pathname}${query ? `?${query}` : ''}${location.hash}`;
  if (sync.mode === 'replace') history.replaceState(null, '', url);
  else history.pushState(null, '', url);
}

import { registerDataViewFeatures } from './features.js';
registerDataViewFeatures({ parseQueryState, serializeQueryState, setQueryUrl });
