/** `urlSync.format: 'params'`: one readable query parameter per part of the view. */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument */
import type { WarDataViewState } from './state.js';

const NAMES = ['sort', 'q', 'expr', 'group', 'page', 'size', 'layout', 'density', 'cols'];

/** Keeps the separators `.` and `,` out of a name or value. */
const getEscaped = (text: string): string => text.replace(/[%.,~]/g, (c) => `%${c.charCodeAt(0).toString(16)}`);
const getUnescaped = (text: string): string =>
  text.replace(/%([0-9a-f]{2})/g, (_, code: string) => String.fromCharCode(parseInt(code, 16)));

// The comma form cannot tell `[]` from `['']`, and an empty parameter means "removed".
const getFacetText = (value: unknown): string =>
  Array.isArray(value) && value.length && value.every((part) => typeof part === 'string' && part)
    ? value.map(getEscaped).join(',')
    : `~${JSON.stringify(value)}`;

const getFacetValue = (text: string): unknown =>
  text.startsWith('~') ? JSON.parse(text.slice(1)) : text.split(',').map(getUnescaped);

function createFields(state: WarDataViewState): Record<string, string | undefined> {
  const { sort, filters, grouping, page, layout } = state;
  return {
    sort: sort?.map((s) => `${getEscaped(s.field)}.${s.direction}`).join(','),
    q: filters?.search,
    expr: filters?.expression ? JSON.stringify(filters.expression) : undefined,
    group: grouping?.groupBy.map(getEscaped).join(','),
    page: page && page.page > 1 ? String(page.page) : undefined,
    size: page ? String(page.pageSize) : undefined,
    layout: layout?.layout,
    density: layout?.density,
    cols: layout?.columns ? JSON.stringify(layout.columns) : undefined,
  };
}

/**
 * Replaces the view's parameters in `params`; every other parameter stays. What
 * the view started with and no longer has is written empty, so it stays removed.
 */
export function setStateParams(
  params: URLSearchParams,
  prefix: string,
  state: WarDataViewState,
  start?: WarDataViewState,
): void {
  for (const name of [...params.keys()])
    if (name.startsWith(`${prefix}f.`) || NAMES.some((known) => name === prefix + known)) params.delete(name);
  const first = start ? createFields(start) : {};
  for (const [name, value] of Object.entries(createFields(state)))
    if (value || first[name]) params.set(prefix + name, value ?? '');
  const facets = state.filters?.facets ?? {};
  for (const field of Object.keys(start?.filters?.facets ?? {}))
    if (!(field in facets)) params.set(`${prefix}f.${field}`, '');
  for (const [field, value] of Object.entries(facets))
    params.set(`${prefix}f.${field}`, getFacetText(value));
}

const getSort = (text: string): WarDataViewState['sort'] =>
  text.split(',').flatMap((entry) => {
    const [field, direction] = entry.split('.');
    return field && (direction === 'asc' || direction === 'desc') ? [{ field: getUnescaped(field), direction }] : [];
  });

/** The state the parameters describe; nothing when there are none. Throws on broken JSON. */
export function getStateParams(params: URLSearchParams, prefix: string): WarDataViewState | undefined {
  const read = (name: string): string | undefined => params.get(prefix + name) ?? undefined;
  const facets = Object.fromEntries(
    [...params]
      .filter(([name, value]) => name.startsWith(`${prefix}f.`) && value)
      .map(([name, value]) => [name.slice(prefix.length + 2), getFacetValue(value)]),
  );
  const state: any = { v: 1 };
  const hasFacet = [...params.keys()].some((name) => name.startsWith(`${prefix}f.`));
  if (read('sort') !== undefined) state.sort = getSort(read('sort')!);
  if (read('q') !== undefined || read('expr') !== undefined || hasFacet)
    state.filters = {
      search: read('q') ?? '',
      facets,
      ...(read('expr') ? { expression: JSON.parse(read('expr')!) } : {}),
    };
  if (read('group') !== undefined)
    state.grouping = {
      groupBy: read('group')!.split(',').filter(Boolean).map(getUnescaped),
      collapsed: [],
      expanded: [],
    };
  const size = Number(read('size'));
  const page = Number(read('page') || 1);
  if (size > 0 && Number.isInteger(size) && page > 0 && Number.isInteger(page))
    state.page = { page, pageSize: size };
  if (read('layout') || read('density') || read('cols'))
    state.layout = {
      layout: read('layout'),
      density: read('density'),
      ...(read('cols') ? { columns: JSON.parse(read('cols')!) } : {}),
    };
  return Object.keys(state).length > 1 ? (state as WarDataViewState) : undefined;
}
