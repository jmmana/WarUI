import { describe, expect, it, vi } from 'vitest';
import {
  calendarDay,
  createFilterPresets,
  createFilterStore,
  createIncrementalSearch,
  createServerFilter,
  createSetFilterModel,
  debounceFilter,
  filterGroupedRows,
  filterTreeRows,
  fuzzyScore,
  matchCondition,
  parseQuickSyntax,
  renderHighlighted,
} from './filter-kit.js';

const rows = [
  { id: 1, name: 'José', age: 30 },
  { id: 2, name: '', age: 50 },
  { id: 3, name: 'Bo', age: 10 },
];
const ids = (list: readonly { id: number }[]) => list.map((r) => r.id);

describe('filter kit', () => {
  it('matches text, blanks, dates and regex with defined semantics', () => {
    const text = { field: 'name', type: 'text' };
    expect(
      matchCondition('José', { ...text, op: 'equals', value: 'jose' }),
    ).toBe(true);
    expect(matchCondition('  ', { ...text, op: 'blank' })).toBe(true);
    expect(
      matchCondition(null, { ...text, op: 'notContains', value: 'a' }),
    ).toBe(true);
    expect(calendarDay('2024-03-10T23:30:00Z', 'Asia/Tokyo')).toBe(
      '2024-03-11',
    );
    expect(
      matchCondition('abc', { ...text, op: 'matchesRegex', value: '(a+)+$' }),
    ).toBe(false);
    expect(
      matchCondition('abc', { ...text, op: 'matchesRegex', value: '^a' }),
    ).toBe(true);
  });

  it('combines columns, search, external filters, chips and state', () => {
    let adults = true;
    const store = createFilterStore<(typeof rows)[number]>({
      external: {
        label: () => (adults ? 'Adults' : undefined),
        test: (row) => row.age >= 18,
        clear: () => (adults = false),
      },
      maxDepth: 1,
    });
    store.setColumn('age', parseQuickSyntax('age', 'number', '>=30'));
    store.setQuick('jose');
    expect(ids(store.apply(rows))).toEqual([1]);
    const saved = store.serialize();
    store.removeChip('quick');
    expect(ids(store.apply(rows))).toEqual([1, 2]);
    store.clear();
    expect(store.getChips()).toEqual([]);
    expect(store.restore(saved)).toBe(true);
    expect(store.restore('{"quick":1,"columns":{}}')).toBe(false);
    expect(() =>
      store.setAdvanced({
        join: 'and',
        items: [{ join: 'or', items: [{ join: 'or', items: [] }] }],
      }),
    ).toThrow(RangeError);
  });

  it('supports fuzzy search, highlighting and set values', async () => {
    expect(fuzzyScore('Monitor', 'moniotr')).toBeGreaterThan(0.8);
    expect(fuzzyScore('Cable', 'moniotr')).toBeLessThan(0.5);
    const host = document.createElement('span');
    expect(renderHighlighted(host, 'José <b>', 'jose')).toBe(1);
    expect(host.innerHTML).toBe('<mark>José</mark> &lt;b&gt;');
    const set = createSetFilterModel();
    await set.load(() => Promise.resolve(['b', 'a', 'ab']));
    set.search('a');
    set.selectAllResults(false);
    expect(set.getSelected()).toEqual(['b']);
  });

  it('debounces, keeps presets and aborts stale requests', async () => {
    vi.useFakeTimers();
    const run = vi.fn();
    const later = debounceFilter(run, () => 100);
    later('a');
    later('b');
    vi.advanceTimersByTime(100);
    later('c');
    later.flush();
    expect(run.mock.calls).toEqual([['b'], ['c']]);
    vi.useRealTimers();
    const presets = createFilterPresets([{ name: 'All', state: '{}' }]);
    expect([presets.save('All', 'x'), presets.save('Mine', 'x')]).toEqual([
      false,
      true,
    ]);
    const seen: string[][] = [];
    const server = createServerFilter<string>({
      load: (state) => Promise.resolve([state]),
      onRows: (list) => seen.push([...list]),
    });
    await Promise.all([server('one'), server('two')]);
    expect(seen).toEqual([['two']]);
  });

  it('filters trees, groups and incrementally', () => {
    const tree = filterTreeRows(rows, {
      getId: (r) => r.id,
      getParentId: (r) => (r.id === 3 ? 1 : null),
      test: (r) => r.name === 'Bo',
    });
    expect(ids(tree)).toEqual([1, 3]);
    const groups = filterGroupedRows(rows, {
      groupBy: (r) => (r.age > 20 ? 'old' : 'young'),
      aggregate: (list) => list.length,
      testAggregate: (n) => n > 1,
    });
    expect(groups.map((g) => g.key)).toEqual(['old']);
    const search = createIncrementalSearch(rows, (r) => r.name);
    search('b');
    expect(search('bo').scanned).toBe(1);
  });
});
