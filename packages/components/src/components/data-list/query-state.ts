import type { WarDataListQuerySortEntry, WarDataListQueryFilterModel } from './query-types.js';

export interface WarDataListQueryState {
  sort: WarDataListQuerySortEntry[];
  filter?: WarDataListQueryFilterModel;
  search: string;
  facets: Record<string, unknown[]>;
}

export function serializeQuery(
  state: Partial<WarDataListQueryState>,
  prefix = '',
): string {
  const params = new URLSearchParams();
  if (state.sort?.length)
    params.set(
      `${prefix}sort`,
      state.sort
        .map((s) => `${s.direction === 'desc' ? '-' : ''}${s.field}`)
        .join(','),
    );
  if (state.search) params.set(`${prefix}q`, state.search);
  if (
    state.filter &&
    (Array.isArray(state.filter)
      ? state.filter.length
      : state.filter.children.length)
  )
    params.set(`${prefix}filter`, JSON.stringify(state.filter));
  if (state.facets && Object.values(state.facets).some((v) => v.length))
    params.set(`${prefix}facets`, JSON.stringify(state.facets));
  return params.toString();
}

export function deserializeQuery(
  text: string,
  prefix = '',
): Partial<WarDataListQueryState> {
  const params = new URLSearchParams(text.replace(/^[?#]/, ''));
  const out: Partial<WarDataListQueryState> = {};
  const sort = params.get(`${prefix}sort`);
  if (sort)
    out.sort = sort
      .split(',')
      .filter(Boolean)
      .map((part) =>
        part.startsWith('-')
          ? { field: part.slice(1), direction: 'desc' as const }
          : { field: part, direction: 'asc' as const },
      );
  const q = params.get(`${prefix}q`);
  if (q) out.search = q;
  for (const name of ['filter', 'facets'] as const) {
    const raw = params.get(`${prefix}${name}`);
    if (!raw) continue;
    try {
      (out as Record<string, unknown>)[name] = JSON.parse(raw);
    } catch {
      /* ignore malformed state */
    }
  }
  return out;
}
