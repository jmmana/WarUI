import { afterEach, expect, test, vi } from 'vitest';
import {
  transferListAll,
  transferListCheck as check,
  transferListClick as click,
  transferListLabels as labels,
  transferListMake as make,
  transferListPart as part,
  transferListRecord as record,
} from './transfer-test-kit.js';
import {
  transferMatchRanges,
  transferSortEntries,
  transferTermRanges,
} from './transfer-search.js';
import type { WarTransferList } from './war-transfer-list.js';

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

const people = [
  {
    key: 1,
    label: 'José Álvarez',
    city: 'Cali',
    age: 40,
    born: '1980-02-01',
    tag: 'a',
  },
  {
    key: 2,
    label: 'jose smith',
    city: 'Lima',
    age: 9,
    born: '1999-05-01',
    tag: 'b',
  },
  {
    key: 3,
    label: 'Ana Maria',
    city: 'Quito',
    age: 25,
    born: '1990-01-01',
    tag: 'a',
  },
  {
    key: 4,
    label: 'Maria Ana',
    city: 'Cali',
    age: 25,
    born: '1985-01-01',
    tag: 'b',
  },
];
const type = async (
  el: WarTransferList,
  side: string,
  text: string,
): Promise<void> => {
  const input = part(
    el,
    `[data-side="${side}"] .search-input`,
  ) as HTMLInputElement;
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await el.updateComplete;
};

test('TRAN-A03-F01 each list has its own search box', async () => {
  const el = await make(
    {
      sourceSearch: { enabled: true, placeholder: 'Find source' },
      targetSearch: { enabled: true, multiTerm: 'off' },
      defaultValue: [3, 4],
    },
    people,
  );
  const log = record(el, 'war-searchchange');
  await type(el, 'source', 'jose');
  expect(labels(el, 'source')).toEqual(['José Álvarez', 'jose smith']);
  expect(labels(el, 'target')).toEqual(['Ana Maria', 'Maria Ana']);
  await type(el, 'target', 'maria a');
  expect(labels(el, 'target')).toEqual(['Maria Ana']);
  expect(log.map((l) => [l['list'], l['query']])).toEqual([
    ['source', 'jose'],
    ['target', 'maria a'],
  ]);
  expect(
    (part(el, '[data-side="source"] .search-input') as HTMLInputElement)
      .placeholder,
  ).toBe('Find source');
  const none = await make({}, people);
  expect(part(none, '.search-input')).toBeNull();
});

test('TRAN-A03-F02 the clear button, Escape and clearSearch empty the query', async () => {
  const el = await make(
    { sourceSearch: { enabled: true, clearable: true }, clearOnEscape: true },
    people,
  );
  expect(part(el, '.clear')).toBeNull();
  await type(el, 'source', 'ana');
  expect(labels(el, 'source')).toHaveLength(2);
  const cleared = vi.fn();
  el.onSearchClear = cleared;
  await click(el, part(el, '.clear'));
  expect(labels(el, 'source')).toHaveLength(4);
  expect(cleared).toHaveBeenCalledTimes(1);
  await type(el, 'source', 'ana');
  part(el, '.search-input')!.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  );
  await el.updateComplete;
  expect(labels(el, 'source')).toHaveLength(4);
  await type(el, 'source', 'ana');
  el.clearSearch('source');
  await el.updateComplete;
  expect((part(el, '.search-input') as HTMLInputElement).value).toBe('');
});

test('TRAN-A03-F03 debounce waits for the last keystroke and fires one change', async () => {
  vi.useFakeTimers();
  const el = await make({ searchable: true, searchDebounce: 200 }, people);
  const raw = record(el, 'war-searchinput');
  const changes = record(el, 'war-searchchange');
  await type(el, 'source', 'a');
  await type(el, 'source', 'an');
  await type(el, 'source', 'ana');
  expect(raw).toHaveLength(3);
  expect(labels(el, 'source')).toHaveLength(4);
  vi.advanceTimersByTime(199);
  expect(changes).toHaveLength(0);
  vi.advanceTimersByTime(2);
  await el.updateComplete;
  expect(changes).toHaveLength(1);
  expect(labels(el, 'source')).toHaveLength(2);
  await type(el, 'source', 'smith');
  el.flushSearch('source');
  await el.updateComplete;
  expect(labels(el, 'source')).toEqual(['jose smith']);
});

test('TRAN-A03-F04 counts show visible and total only while filtering', async () => {
  const el = await make({ showCounts: true, searchable: true }, people);
  const log = record(el, 'war-countchange');
  const counts = () => part(el, '[data-side="source"] .counts')?.textContent;
  expect(counts()).toBe('4');
  await type(el, 'source', 'ana');
  expect(counts()).toBe('2 / 4');
  expect(el.getCounts('source')).toMatchObject({
    visible: 2,
    total: 4,
    filtered: true,
  });
  expect(log.length).toBeGreaterThan(0);
  el.countFormat = '{visible} of {total}';
  await el.updateComplete;
  expect(counts()).toBe('2 of 4');
  el.countFormat = (c) => `shown ${String(c['visible'])}`;
  await el.updateComplete;
  expect(counts()).toBe('shown 2');
});

test('TRAN-A03-F05 matching ignores case unless caseSensitive is set', async () => {
  const el = await make({ searchable: true }, people);
  await type(el, 'source', 'ANA');
  expect(labels(el, 'source')).toHaveLength(2);
  const strict = await make(
    { sourceSearch: { enabled: true, caseSensitive: true } },
    people,
  );
  await type(strict, 'source', 'ANA');
  expect(labels(strict, 'source')).toEqual([]);
  await type(strict, 'source', 'Ana');
  expect(labels(strict, 'source')).toEqual(['Ana Maria', 'Maria Ana']);
});

test('TRAN-A03-F06 diacritics are ignored by default and can be kept', async () => {
  const el = await make({ searchable: true }, people);
  await type(el, 'source', 'jose alvarez');
  expect(labels(el, 'source')).toEqual(['José Álvarez']);
  const keep = await make(
    { sourceSearch: { enabled: true, ignoreDiacritics: false } },
    people,
  );
  await type(keep, 'source', 'jose');
  expect(labels(keep, 'source')).toEqual(['jose smith']);
  const custom = await make(
    {
      sourceSearch: {
        enabled: true,
        normalizeText: (s: string) => s.replace(/a/g, 'x'),
      },
    },
    people,
  );
  await type(custom, 'source', 'ana');
  expect(labels(custom, 'source')).toHaveLength(2);
});

test('TRAN-A03-F07 the collator strategy honours locale and sensitivity', () => {
  const base = { matchStrategy: 'collator', locale: 'es' } as const;
  expect(
    transferTermRanges('José', 'jose', { ...base, sensitivity: 'base' }),
  ).toEqual([[0, 4]]);
  expect(
    transferTermRanges('José', 'jose', { ...base, sensitivity: 'accent' }),
  ).toEqual([]);
  expect(
    transferTermRanges('José', 'josé', { ...base, sensitivity: 'accent' }),
  ).toEqual([[0, 4]]);
  expect(
    transferTermRanges('Jose', 'jose', { ...base, sensitivity: 'case' }),
  ).toEqual([]);
  expect(
    transferTermRanges('Jose', 'Jose', { ...base, sensitivity: 'variant' }),
  ).toEqual([[0, 4]]);
});

test('TRAN-A03-F08 match modes and multi-term search follow the documented sets', async () => {
  const items = ['red fox', 'fox red', 'foxtrot', 'a fox', 'fox'];
  const run = async (opts: Record<string, unknown>, q: string) => {
    const el = await make({ sourceSearch: { enabled: true, ...opts } }, items);
    await type(el, 'source', q);
    return labels(el, 'source');
  };
  expect(await run({ matchMode: 'contains' }, 'fox')).toHaveLength(5);
  expect(await run({ matchMode: 'startsWith' }, 'fox')).toEqual([
    'fox red',
    'foxtrot',
    'fox',
  ]);
  expect(await run({ matchMode: 'wordStart' }, 'fox')).toEqual([
    'red fox',
    'fox red',
    'foxtrot',
    'a fox',
    'fox',
  ]);
  expect(await run({ matchMode: 'wordStart' }, 'ox')).toEqual([]);
  expect(await run({ matchMode: 'exact' }, 'fox')).toEqual(['fox']);
  expect(await run({ multiTerm: 'all' }, 'red fox')).toEqual([
    'red fox',
    'fox red',
  ]);
  expect(await run({ multiTerm: 'any' }, 'trot a')).toEqual([
    'foxtrot',
    'a fox',
  ]);
  expect(await run({ multiTerm: 'off' }, 'red fox')).toEqual(['red fox']);
});

test('TRAN-A03-F09 search spans several fields, nested paths and custom text', async () => {
  const items = [
    { key: 1, label: 'One', address: { city: 'Lima' } },
    { key: 2, label: 'Two', address: { city: 'Cali' } },
  ];
  const el = await make(
    { sourceSearch: { enabled: true, fields: ['label', 'address.city'] } },
    items,
  );
  await type(el, 'source', 'cali');
  expect(labels(el, 'source')).toEqual(['Two']);
  await type(el, 'source', 'one');
  expect(labels(el, 'source')).toEqual(['One']);
  const fn = await make(
    {
      sourceSearch: {
        enabled: true,
        fields: [(i: unknown) => `#${(i as { key: number }).key}`],
      },
    },
    items,
  );
  await type(fn, 'source', '#2');
  expect(labels(fn, 'source')).toEqual(['Two']);
  const get = await make(
    { sourceSearch: { enabled: true, getSearchText: () => ['zzz'] } },
    items,
  );
  await type(get, 'source', 'zzz');
  expect(labels(get, 'source')).toHaveLength(2);
});

test('TRAN-A03-F10 highlights matched text as marks mapped to original indexes', async () => {
  const el = await make(
    {
      highlightMatches: true,
      highlightClass: 'hit',
      sourceSearch: { enabled: true },
    },
    people,
  );
  await type(el, 'source', 'alvarez');
  const mark = part(el, 'mark');
  expect(mark?.textContent).toBe('Álvarez');
  expect(mark?.className).toBe('hit');
  expect(transferMatchRanges('José Álvarez', 'jose', {})).toEqual([[0, 4]]);
  expect(el.getMatchRanges(people[0]!, 'source')).toEqual([[5, 12]]);
  el.renderHighlight = (text) => `<<${text}>>`;
  await el.updateComplete;
  expect(part(el, '.text')?.textContent).toContain('<<');
});

test('TRAN-A03-F11 a filter predicate replaces, narrows or widens the built-in match', async () => {
  const seen: unknown[] = [];
  const predicate = (
    item: unknown,
    q: string,
    ctx: { list: string; terms: string[] },
  ) => {
    seen.push([ctx.list, ctx.terms, q]);
    return (item as { age: number }).age > 30;
  };
  const el = await make(
    { searchable: true, filterPredicate: predicate },
    people,
  );
  await type(el, 'source', 'maria x');
  expect(labels(el, 'source')).toEqual(['José Álvarez']);
  expect(seen[0]).toEqual(['source', ['maria', 'x'], 'maria x']);
  el.filterPredicateMode = 'and';
  await el.updateComplete;
  expect(labels(el, 'source')).toEqual([]);
  el.filterPredicateMode = 'or';
  await type(el, 'source', 'maria');
  expect(labels(el, 'source')).toEqual([
    'José Álvarez',
    'Ana Maria',
    'Maria Ana',
  ]);
  el.filterPredicate = () => false;
  el.refilter();
  await el.updateComplete;
  expect(labels(el, 'source')).toEqual(['Ana Maria', 'Maria Ana']);
});

test('TRAN-A03-F12 chips OR within a field, AND across fields and with the text', async () => {
  const chips = [
    { field: 'city', values: ['Cali', 'Lima', 'Quito'] },
    { field: 'tag', values: ['a', 'b'] },
  ];
  const el = await make({ filterChips: chips, searchable: true }, people);
  const log = record(el, 'war-chipfilterchange');
  const chip = (f: string, v: string) =>
    transferListAll(el, `[data-side="source"] .chip[data-field="${f}"]`).find(
      (c) => c.textContent?.trim() === v,
    );
  await click(el, chip('city', 'Cali'));
  await click(el, chip('city', 'Lima'));
  expect(labels(el, 'source')).toEqual([
    'José Álvarez',
    'jose smith',
    'Maria Ana',
  ]);
  await click(el, chip('tag', 'b'));
  expect(labels(el, 'source')).toEqual(['jose smith', 'Maria Ana']);
  await type(el, 'source', 'maria');
  expect(labels(el, 'source')).toEqual(['Maria Ana']);
  expect(log.at(-1)).toMatchObject({
    list: 'source',
    field: 'tag',
    values: ['b'],
  });
  el.setChipFilter('source', 'tag', []);
  el.setChipFilter('source', 'city', []);
  await el.updateComplete;
  expect(labels(el, 'source')).toEqual(['Ana Maria', 'Maria Ana']);
});

test('TRAN-A03-F13 sorts stably by type and direction and reports the change', async () => {
  const fields = [
    { field: 'label', label: 'Name' },
    { field: 'age', label: 'Age', type: 'number' as const },
    { field: 'born', label: 'Born', type: 'date' as const },
  ];
  const el = await make({ sortable: true, sortFields: fields }, people);
  const log = record(el, 'war-sortchange');
  el.setSort('source', 'age', 'asc');
  await el.updateComplete;
  expect(labels(el, 'source')).toEqual([
    'jose smith',
    'Ana Maria',
    'Maria Ana',
    'José Álvarez',
  ]);
  el.setSort('source', 'age', 'desc');
  await el.updateComplete;
  expect(labels(el, 'source')).toEqual([
    'José Álvarez',
    'Ana Maria',
    'Maria Ana',
    'jose smith',
  ]);
  el.setSort('source', 'born', 'asc');
  await el.updateComplete;
  expect(labels(el, 'source')[0]).toBe('José Álvarez');
  expect(log).toHaveLength(3);
  const select = part(
    el,
    '[data-side="source"] .sort-field',
  ) as HTMLSelectElement;
  select.value = 'label';
  select.dispatchEvent(new Event('change', { bubbles: true }));
  await el.updateComplete;
  expect(labels(el, 'source')[0]).toBe('Ana Maria');
  await click(el, part(el, '[data-side="source"] .sort-dir'));
  expect(labels(el, 'source')[0]).toBe('Maria Ana');
  const global = await make(
    { sortBy: 'age', sortDirection: 'desc', sortFields: fields },
    people,
  );
  expect(labels(global, 'source')[0]).toBe('José Álvarez');
});

test('TRAN-A03-F14 multi-key sort, key comparators and null placement', () => {
  const entries = [
    { n: 'b', g: 1 },
    { n: 'a', g: 2 },
    { n: 'c', g: 1 },
    { n: null, g: 1 },
  ].map((item, i) => ({
    key: i,
    canon: i,
    item,
    label: String(item.n ?? ''),
    description: undefined,
    disabled: false,
    locked: false,
    reason: undefined,
  }));
  const names = (keys: Parameters<typeof transferSortEntries>[1], o = {}) =>
    transferSortEntries(entries, keys, o).map((e) => e.label);
  expect(names([{ field: 'g' }, { field: 'n', direction: 'desc' }])).toEqual([
    'c',
    'b',
    '',
    'a',
  ]);
  expect(names([{ field: 'n' }])).toEqual(['a', 'b', 'c', '']);
  expect(names([{ field: 'n' }], { nullsPosition: 'first' })).toEqual([
    '',
    'a',
    'b',
    'c',
  ]);
  expect(
    names([{ comparator: (x, y) => y.label.localeCompare(x.label) }]),
  ).toEqual(['c', 'b', 'a', '']);
  expect(
    transferSortEntries(entries, [], {
      comparator: (x, y) => x.label.length - y.label.length,
    }).map((e) => e.label)[0],
  ).toBe('');
});

test('TRAN-A03-F15 keepSourceOrder shows the target in source order and moves back to place', async () => {
  const el = await make({ keepSourceOrder: true }, people);
  await el.moveKeys([4, 1], 'toTarget');
  await el.updateComplete;
  expect(labels(el, 'target')).toEqual(['José Álvarez', 'Maria Ana']);
  const keyed = await make({ keepSourceOrder: true, orderKey: 'age' }, people);
  await keyed.moveKeys([1, 2, 3], 'toTarget');
  await keyed.updateComplete;
  expect(labels(keyed, 'target')).toEqual([
    'jose smith',
    'Ana Maria',
    'José Álvarez',
  ]);
  await keyed.moveKeys([2], 'toSource');
  await keyed.updateComplete;
  expect(labels(keyed, 'source')).toEqual(['jose smith', 'Maria Ana']);
});

test('TRAN-A03-F16 natural and locale collation order digit runs numerically', async () => {
  const items = ['item 10', 'item 2', 'Item 1', 'élan'];
  const fields = [{ field: 'label', type: 'natural' as const }];
  const el = await make(
    { sortBy: 'label', sortFields: fields, sortLocale: 'en' },
    items,
  );
  expect(labels(el, 'source')).toEqual(['élan', 'Item 1', 'item 2', 'item 10']);
  const plain = await make(
    { sortBy: 'label', sortCollation: { numeric: true } },
    items,
  );
  expect(labels(plain, 'source')).toEqual([
    'élan',
    'Item 1',
    'item 2',
    'item 10',
  ]);
  const text = await make({ sortBy: 'label' }, ['item 10', 'item 2']);
  expect(labels(text, 'source')).toEqual(['item 10', 'item 2']);
});

test('TRAN-A03-F17 select-all and moves follow the filter and keep hidden picks', async () => {
  const el = await make(
    { searchable: true, showHiddenSelectionHint: true },
    people,
  );
  await check(el, 'source', 'Maria Ana');
  await type(el, 'source', 'jose');
  el.selectAll('source');
  await el.updateComplete;
  expect(el.getSelection('source')).toEqual([4, 1, 2]);
  const all = part(el, '[data-side="source"] .all') as HTMLInputElement;
  expect(all.checked).toBe(true);
  expect(part(el, '.hint')?.textContent).toContain('1 selected hidden');
  expect((await el.moveSelected('toTarget')).movedKeys).toEqual([1, 2]);
  const every = await make(
    {
      searchable: true,
      transferScope: 'allSelected',
      preserveHiddenSelection: true,
    },
    people,
  );
  every.setSelection('source', [4]);
  await type(every, 'source', 'jose');
  expect((await every.moveSelected('toTarget')).movedKeys).toEqual([4]);
});

test('TRAN-A03-F18 a move into a filtered list hides, pins or clears and reports feedback', async () => {
  const hide = await make(
    {
      targetSearch: { enabled: true },
      defaultFilterState: {
        version: 1,
        target: { query: 'zzz', options: {}, chips: {} },
      },
    },
    people,
  );
  const log = record(hide, 'war-transferfeedback');
  await hide.moveKeys([1], 'toTarget');
  await hide.updateComplete;
  expect(labels(hide, 'target')).toEqual([]);
  expect(log[0]).toMatchObject({
    movedIds: [1],
    hiddenIds: [1],
    list: 'target',
  });
  const pin = await make(
    {
      onTransferIntoFiltered: 'pinVisible',
      defaultFilterState: {
        version: 1,
        target: { query: 'zzz', options: {}, chips: {} },
      },
    },
    people,
  );
  await pin.moveKeys([1], 'toTarget');
  await pin.updateComplete;
  expect(labels(pin, 'target')).toEqual(['José Álvarez']);
  expect(pin.getCounts('target')).toMatchObject({ visible: 1, pinned: 1 });
  const clear = await make(
    {
      onTransferIntoFiltered: 'clearFilter',
      defaultFilterState: {
        version: 1,
        target: { query: 'zzz', options: {}, chips: {} },
      },
    },
    people,
  );
  await clear.moveKeys([1], 'toTarget');
  await clear.updateComplete;
  expect(labels(clear, 'target')).toEqual(['José Álvarez']);
  vi.useFakeTimers();
  const timed = await make(
    {
      onTransferIntoFiltered: 'pinVisible',
      pinnedDuration: 100,
      defaultFilterState: {
        version: 1,
        target: { query: 'zzz', options: {}, chips: {} },
      },
    },
    people,
  );
  await timed.moveKeys([2], 'toTarget');
  vi.advanceTimersByTime(101);
  await timed.updateComplete;
  expect(labels(timed, 'target')).toEqual([]);
});

test('TRAN-A03-F19 filter state is versioned and, when controlled, only changes through the host', async () => {
  const el = await make({ searchable: true }, people);
  await type(el, 'source', 'ana');
  const state = el.getFilterState();
  expect(state['version']).toBe(1);
  expect(state['source']).toMatchObject({ query: 'ana', chips: {} });
  el.setFilterState({
    version: 1,
    source: { query: 'smith', options: {}, chips: {} },
  });
  await el.updateComplete;
  expect(labels(el, 'source')).toEqual(['jose smith']);
  const controlled = await make(
    {
      searchable: true,
      filterState: {
        version: 1,
        source: { query: 'cali', options: {}, chips: {} },
      },
    },
    people,
  );
  const seen: unknown[] = [];
  controlled.onFilterStateChange = (s) => seen.push(s);
  expect(labels(controlled, 'source')).toEqual([]);
  await type(controlled, 'source', 'x');
  expect(seen).toHaveLength(1);
  expect((seen[0] as { source: { query: string } }).source.query).toBe('x');
  controlled.filterState = {
    version: 1,
    source: { query: 'ana', options: {}, chips: {} },
  };
  await controlled.updateComplete;
  expect(labels(controlled, 'source')).toHaveLength(2);
});

test('TRAN-A03-F20 server mode asks the provider and only the latest answer is shown', async () => {
  const calls: {
    query: string;
    signal: AbortSignal;
    resolve: (v: { items: unknown[]; total: number }) => void;
  }[] = [];
  const el = await make(
    {
      filterMode: 'server',
      searchable: true,
      dataProvider: (
        _list: string,
        q: { query: string; signal: AbortSignal },
      ) =>
        new Promise((resolve) =>
          calls.push({ query: q.query, signal: q.signal, resolve }),
        ),
    },
    [],
  );
  await type(el, 'source', 'a');
  await type(el, 'source', 'ab');
  const sources = calls.filter((c) => c.query === 'a' || c.query === 'ab');
  expect(sources[0]!.signal.aborted).toBe(true);
  expect(sources.at(-1)!.signal.aborted).toBe(false);
  sources.at(-1)!.resolve({ items: [{ key: 'z', label: 'Zed' }], total: 40 });
  sources[0]!.resolve({ items: [{ key: 'y', label: 'Stale' }], total: 1 });
  await Promise.resolve();
  await Promise.resolve();
  await el.updateComplete;
  expect(labels(el, 'source')).toEqual(['Zed']);
  expect(el.getCounts('source')['total']).toBe(40);
  expect((await el.moveKeys(['z'], 'toTarget')).movedKeys).toEqual(['z']);
});

test('TRAN-A03-F21 the no-results state only shows when items exist and offers recovery', async () => {
  const el = await make(
    { searchable: true, noResultsActions: ['clearSearch'] },
    people,
  );
  await type(el, 'source', 'zzz');
  expect(part(el, '[data-side="source"] .no-results')?.textContent).toContain(
    'No results',
  );
  await click(el, part(el, '.recover'));
  expect(labels(el, 'source')).toHaveLength(4);
  expect(part(el, '[data-side="source"] .no-results')).toBeNull();
  expect(part(el, '[data-side="target"] .empty')?.textContent).toContain(
    'No items',
  );
  el.noResultsTemplate = () => 'Nothing here';
  el.emptyTemplate = () => 'Start empty';
  await type(el, 'source', 'zzz');
  expect(part(el, '.no-results')?.textContent).toContain('Nothing here');
  expect(part(el, '[data-side="target"] .empty')?.textContent).toContain(
    'Start empty',
  );
  const reset = await make(
    {
      searchable: true,
      filterChips: [{ field: 'tag', values: ['a'] }],
      noResultsActions: ['resetAll'],
    },
    people,
  );
  await type(reset, 'source', 'zzz');
  await click(reset, part(reset, '.recover'));
  expect(labels(reset, 'source')).toHaveLength(4);
});
