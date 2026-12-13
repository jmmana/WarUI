/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-type-assertion, @typescript-eslint/require-await */
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-list.js';
import type { WarDataList } from './war-data-list.js';
import {
  deserializeQuery,
  evaluateFilter,
  facetCounts,
  fuzzyDistance,
  highlightRanges,
  normalizeText,
  registerFilterOperator,
  serializeQuery,
  sortItems,
  unregisterFilterOperator,
  validateFilterModel,
} from './query.js';

const people = [
  { id: 1, name: 'Émile', city: 'Paris', age: 30, tag: 'a' },
  { id: 2, name: 'emma', city: 'Berlin', age: 25, tag: 'b' },
  { id: 3, name: 'Zoe', city: 'Paris', age: null, tag: 'a' },
  { id: 4, name: 'Item 10', city: 'Rome', age: 41, tag: 'c' },
  { id: 5, name: 'Item 2', city: 'Rome', age: 19, tag: 'c' },
];
const create = () => {
  const list = document.createElement(
    'war-data-list',
  ) as unknown as WarDataList;
  list.itemKey = 'id';
  list.textField = 'name';
  list.items = people;
  document.body.append(list);
  return list;
};
const settle = async (list: WarDataList) => {
  for (let i = 0; i < 4; i++) {
    await Promise.resolve();
    await list.updateComplete;
  }
};
const names = (list: WarDataList) =>
  [...list.shadowRoot!.querySelectorAll('[role="listitem"]')].map((el) =>
    el.getAttribute('aria-label'),
  );
const spy = (list: WarDataList, name: string) => {
  const fn = vi.fn();
  list.addEventListener(name, fn);
  return fn;
};
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  unregisterFilterOperator('twice');
});

describe('WarDataList A04 query', () => {
  it('F01 sorts by one field through the selector', async () => {
    const list = create();
    list.sortFields = [{ field: 'age' }, { field: 'name' }];
    list.showSortSelector = true;
    const change = spy(list, 'sortChange');
    await settle(list);
    const select = list.shadowRoot!.querySelector('select')!;
    select.value = 'age';
    select.dispatchEvent(new Event('change'));
    await settle(list);
    expect(names(list)).toEqual(['Item 2', 'emma', 'Émile', 'Item 10', 'Zoe']);
    expect(change.mock.calls[0]![0].detail.sort).toEqual([
      { field: 'age', direction: 'asc' },
    ]);
    list.defaultSort = undefined;
  });

  it('F02 toggles direction, cycles and clears', async () => {
    const list = create();
    list.sortFields = [{ field: 'age' }];
    list.allowUnsorted = true;
    await settle(list);
    list.toggleSort('age');
    expect(list.sortModel).toEqual([{ field: 'age', direction: 'asc' }]);
    list.toggleSort('age');
    expect(list.sortModel![0]!.direction).toBe('desc');
    list.toggleSort('age');
    expect(list.sortModel).toEqual([]);
    list.setSort([{ field: 'age', direction: 'asc' }]);
    list.clearSort();
    expect(list.sortModel).toEqual([]);
  });

  it('F03 multi-field priority and field management', async () => {
    const list = create();
    list.multiSort = true;
    list.maxSortFields = 2;
    list.setSort([
      { field: 'city', direction: 'asc' },
      { field: 'name', direction: 'desc' },
    ]);
    await settle(list);
    expect(names(list)).toEqual(['emma', 'Zoe', 'Émile', 'Item 2', 'Item 10']);
    list.addSortField('age');
    expect(list.sortModel).toHaveLength(2);
    list.moveSortField('name', 0);
    expect(list.sortModel![0]!.field).toBe('name');
    list.removeSortField('name');
    expect(list.sortModel!.map((s) => s.field)).toEqual(['city']);
  });

  it('F04 custom comparator, valueGetter and nulls position', () => {
    const asc = sortItems(
      people,
      [{ field: 'age', direction: 'asc' }],
      [{ field: 'age', nullsPosition: 'first' }],
    );
    expect(asc[0]!.id).toBe(3);
    const desc = sortItems(people, [{ field: 'age', direction: 'desc' }]);
    expect(desc[desc.length - 1]!.id).toBe(3);
    const byLen = sortItems(
      people,
      [{ field: 'x', direction: 'asc' }],
      [
        {
          field: 'x',
          valueGetter: (item) => (item as { name: string }).name.length,
          comparator: (a, b) => (a as number) - (b as number),
        },
      ],
    );
    expect(byLen[0]!.name).toBe('Zoe');
  });

  it('F05 locale-aware collation', () => {
    const named = [
      { name: 'Item 10' },
      { name: 'Item 2' },
      { name: 'ápple' },
      { name: 'Zed' },
    ];
    const numeric = sortItems(
      named,
      [{ field: 'name', direction: 'asc' }],
      [],
      {
        locale: 'en',
        numeric: true,
      },
    );
    expect(numeric.map((n) => n.name).slice(0, 2)).toEqual(['ápple', 'Item 2']);
    const plain = sortItems(named, [{ field: 'name', direction: 'asc' }], [], {
      locale: 'en',
    });
    expect(plain.map((n) => n.name).indexOf('Item 10')).toBeLessThan(
      plain.map((n) => n.name).indexOf('Item 2'),
    );
  });

  it('F06 quick search and programmatic term', async () => {
    const list = create();
    list.searchable = true;
    list.searchFields = ['name', 'city'];
    const change = spy(list, 'searchChange');
    await settle(list);
    list.setSearchTerm('rome');
    await settle(list);
    expect(names(list)).toEqual(['Item 10', 'Item 2']);
    expect(change).toHaveBeenCalledTimes(1);
    list.clearSearch();
    await settle(list);
    expect(names(list)).toHaveLength(5);
  });

  it('F07 debounces with pending state, min length and flush', async () => {
    vi.useFakeTimers();
    const list = create();
    list.searchable = true;
    list.searchFields = ['name'];
    list.searchDebounceMs = 200;
    list.searchMinLength = 2;
    await settle(list);
    list.setSearchTerm('it');
    expect(list.searchPending).toBe(true);
    await vi.advanceTimersByTimeAsync(199);
    expect(list.searchTerm).toBe('');
    await vi.advanceTimersByTimeAsync(2);
    expect(list.searchTerm).toBe('it');
    expect(list.searchPending).toBe(false);
    list.setSearchTerm('z');
    await vi.advanceTimersByTimeAsync(300);
    expect(list.searchTerm).toBe('it');
    list.setSearchTerm('zo');
    list.flushSearch();
    expect(list.searchTerm).toBe('zo');
  });

  it('F08 normalizes case and diacritics', async () => {
    expect(normalizeText('Émile', { ignoreDiacritics: true })).toBe('emile');
    expect(normalizeText('Émile', { caseInsensitive: false })).toBe('Émile');
    const list = create();
    list.searchFields = ['name'];
    list.searchNormalize = { ignoreDiacritics: true };
    list.setSearchTerm('emile');
    await settle(list);
    expect(names(list)).toEqual(['Émile']);
    list.searchNormalize = { custom: (t) => t.replace(/item/gi, 'x') };
    list.setSearchTerm('x 2');
    await settle(list);
    expect(names(list)).toEqual(['Item 2']);
  });

  it('F09 highlights matches', async () => {
    expect(highlightRanges('banana', 'an')).toEqual([
      [1, 3],
      [3, 5],
    ]);
    expect(highlightRanges('Émile', 'emi', { ignoreDiacritics: true })).toEqual(
      [[0, 3]],
    );
    const list = create();
    list.searchFields = ['name'];
    list.highlightMatches = true;
    list.setSearchTerm('item');
    await settle(list);
    const mark = list.shadowRoot!.querySelector('mark.match');
    expect(mark!.textContent).toBe('Item');
    expect(list.getHighlightRanges('an item')).toEqual([[3, 7]]);
    list.highlightTag = 'em';
    list.requestUpdate();
    list.forceUpdate?.();
  });

  it('F10 typed filters via the filter model', async () => {
    const list = create();
    list.filterFields = [{ field: 'age', type: 'number' }];
    const change = spy(list, 'filterChange');
    list.setFilter([{ field: 'age', operator: 'gte', value: 25 }]);
    await settle(list);
    expect(names(list)).toEqual(['Émile', 'emma', 'Item 10']);
    expect(change).toHaveBeenCalled();
    list.setFilter([{ field: 'city', operator: 'startsWith', value: 'pa' }]);
    await settle(list);
    expect(names(list)).toEqual(['Émile', 'Zoe']);
    list.clearFilter();
    await settle(list);
    expect(names(list)).toHaveLength(5);
  });

  it('F11 faceted filters with live counts', async () => {
    const counts = facetCounts(people, [{ field: 'city' }, { field: 'tag' }], {
      tag: ['a'],
    });
    expect(counts.city!.find((c) => c.value === 'Paris')!.count).toBe(2);
    const list = create();
    list.facets = [{ field: 'city', maxVisible: 2 }];
    await settle(list);
    expect(list.shadowRoot!.querySelectorAll('.facet label')).toHaveLength(2);
    list.toggleFacet('city', 'Rome');
    await settle(list);
    expect(names(list)).toEqual(['Item 10', 'Item 2']);
    list.hideZeroCountFacets = true;
    list.toggleFacet('city', 'Rome');
    await settle(list);
    expect(names(list)).toHaveLength(5);
  });

  it('F12 active chips and clear-all', async () => {
    const list = create();
    list.showActiveFilters = true;
    list.filterFields = [{ field: 'city', label: 'City' }];
    list.setFilter([{ field: 'city', operator: 'equals', value: 'Rome' }]);
    list.searchFields = ['name'];
    list.setSearchTerm('item');
    await settle(list);
    const chips = list.shadowRoot!.querySelectorAll('.chip');
    expect(chips[0]!.textContent).toContain('City equals Rome');
    list.maxVisibleChips = 1;
    await settle(list);
    expect(list.shadowRoot!.querySelector('.chip.more')!.textContent).toBe(
      '+1',
    );
    list.shadowRoot!.querySelector<HTMLButtonElement>('.clear-all')!.click();
    await settle(list);
    expect(names(list)).toHaveLength(5);
  });

  it('F13 nested AND/OR groups and validation', async () => {
    const model = {
      logic: 'or' as const,
      children: [
        { field: 'city', operator: 'equals', value: 'Paris' },
        {
          logic: 'and' as const,
          children: [
            { field: 'city', operator: 'equals', value: 'Rome' },
            { field: 'age', operator: 'gt', value: 30 },
          ],
        },
      ],
    };
    expect(
      people.filter((p) => evaluateFilter(p, model)).map((p) => p.id),
    ).toEqual([1, 3, 4]);
    expect(evaluateFilter(people[0], { ...model, not: true })).toBe(false);
    expect(validateFilterModel(model, { maxDepth: 1 })).toHaveLength(1);
    expect(validateFilterModel(model, { maxDepth: 3 })).toEqual([]);
    expect(
      validateFilterModel(
        {
          logic: 'and',
          not: true,
          children: [{ field: 'a', operator: 'nope' }],
        },
        { allowNot: false },
      ),
    ).toHaveLength(2);
    const list = create();
    list.filterBuilder = { maxDepth: 3 };
    list.setFilter(model);
    await settle(list);
    expect(names(list)).toHaveLength(3);
    expect(list.validateFilterModel()).toEqual([]);
  });

  it('F14 fuzzy matching with tolerance and ranking', async () => {
    expect(fuzzyDistance('paris', 'pariss')).toBe(1);
    const list = create();
    list.searchFields = ['city'];
    list.fuzzy = { maxDistance: 1, rankResults: true };
    list.setSearchTerm('pariss');
    await settle(list);
    expect(names(list)).toEqual(['Émile', 'Zoe']);
    list.fuzzy = { maxDistance: 0 };
    list.setSearchTerm('pariz');
    await settle(list);
    expect(names(list)).toEqual([]);
  });

  it('F15 custom filter operators', async () => {
    registerFilterOperator('twice', {
      label: 'is double',
      serverKey: 'dbl',
      predicate: (value, operand) => Number(value) === Number(operand) * 2,
    });
    const list = create();
    list.setFilter([{ field: 'age', operator: 'twice', value: 15 }]);
    await settle(list);
    expect(names(list)).toEqual(['Émile']);
  });

  it('F16 empty-state messaging with recovery', async () => {
    const list = create();
    list.searchFields = ['name'];
    list.suggestRelaxation = true;
    list.emptyStateActions = [{ id: 'reset', label: 'Reset' }];
    list.showActiveFilters = true;
    list.setSearchTerm('nothing');
    await settle(list);
    const empty = list.shadowRoot!.querySelector('.no-results')!;
    expect(empty.textContent).toContain('No results');
    expect(empty.querySelector('.relax')).not.toBeNull();
    empty.querySelectorAll('button')[0]!.click();
    await settle(list);
    expect(names(list)).toHaveLength(5);
    list.noDataTemplate = 'No data yet';
    list.items = [];
    await settle(list);
    expect(list.shadowRoot!.querySelector('.empty')!.textContent).toContain(
      'No data yet',
    );
  });

  it('F17 unified query API and events', async () => {
    const list = create();
    const change = spy(list, 'queryChange');
    list.setQuery({
      search: 'item',
      sort: [{ field: 'name', direction: 'desc' }],
    });
    await settle(list);
    expect(list.getQuery()).toMatchObject({
      search: 'item',
      sort: [{ field: 'name', direction: 'desc' }],
    });
    expect(change.mock.calls[0]![0].detail.source).toBe('api');
    list.resetQuery();
    expect(list.getQuery().search).toBe('');
    expect(change).toHaveBeenCalledTimes(2);
  });

  it('F18 persists and restores query state', async () => {
    const store = new Map<string, string>();
    const adapter = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    };
    const a = create();
    a.persistState = { key: 'q', adapter, version: 2, include: ['search'] };
    a.setSearchTerm('rome');
    expect(JSON.parse(store.get('q')!)).toEqual({
      version: 2,
      query: { search: 'rome' },
    });
    const b = document.createElement('war-data-list') as unknown as WarDataList;
    b.persistState = { key: 'q', adapter, version: 2 };
    const restored = spy(b, 'stateRestored');
    document.body.append(b);
    expect(b.searchTerm).toBe('rome');
    expect(restored).toHaveBeenCalled();
    const c = document.createElement('war-data-list') as unknown as WarDataList;
    c.persistState = { key: 'q', adapter, version: 3 };
    document.body.append(c);
    expect(c.searchTerm).toBe('');
    a.clearPersistedState();
    expect(store.has('q')).toBe(false);
  });

  it('F19 synchronises state with the URL', async () => {
    expect(
      serializeQuery(
        { sort: [{ field: 'a', direction: 'desc' }], search: 'x' },
        'p_',
      ),
    ).toBe('p_sort=-a&p_q=x');
    expect(deserializeQuery('?p_sort=-a,b&p_q=x', 'p_')).toEqual({
      sort: [
        { field: 'a', direction: 'desc' },
        { field: 'b', direction: 'asc' },
      ],
      search: 'x',
    });
    history.replaceState(null, '', '/');
    const list = create();
    list.urlSync = { paramPrefix: 'l_' };
    list.setSearchTerm('rome');
    expect(location.search).toBe('?l_q=rome');
    history.replaceState(null, '', '/?l_q=paris');
    const other = document.createElement(
      'war-data-list',
    ) as unknown as WarDataList;
    other.urlSync = { paramPrefix: 'l_' };
    document.body.append(other);
    expect(other.searchTerm).toBe('paris');
    history.replaceState(null, '', '/');
  });

  it('F20 server mode requests and applies results', async () => {
    const list = create();
    list.executionMode = 'server';
    const request = spy(list, 'queryRequest');
    list.setSearchTerm('rome');
    expect(request).toHaveBeenCalledTimes(1);
    const detail = request.mock.calls[0]![0].detail;
    expect(detail.search).toBe('rome');
    expect(list.loading).toBe(true);
    list.setServerResult({
      requestId: detail.requestId,
      items: [people[3]!],
      total: 40,
      facetCounts: { city: [{ value: 'Rome', count: 2 }] },
    });
    await settle(list);
    expect(list.loading).toBe(false);
    expect(names(list)).toEqual(['Item 10']);
  });

  it('F21 cancels, orders and recovers server requests', async () => {
    const list = create();
    list.executionMode = 'server';
    const request = spy(list, 'queryRequest');
    list.setSearchTerm('a');
    list.setSearchTerm('ab');
    const [first, second] = request.mock.calls.map((c) => c[0].detail);
    expect(first.signal.aborted).toBe(true);
    expect(second.signal.aborted).toBe(false);
    expect(
      list.setServerResult({ requestId: first.requestId, items: [] }),
    ).toBe(false);
    list.setServerError(new Error('down'), second.requestId);
    await settle(list);
    expect(
      list.shadowRoot!.querySelector('[role="alert"]')!.textContent,
    ).toContain('down');
    list.retryQuery();
    expect(request).toHaveBeenCalledTimes(3);
    list.staleResponsePolicy = 'accept';
    expect(list.setServerResult({ requestId: 1, items: [people[0]!] })).toBe(
      true,
    );
  });
});
