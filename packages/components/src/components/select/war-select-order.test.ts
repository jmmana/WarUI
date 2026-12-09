import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  $,
  active,
  announced,
  choose,
  create,
  events,
  labels,
  press,
  settle,
  type,
} from './select-test-kit.js';
import type { WarSelect } from './war-select.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

const city = [
  { value: 'rome', label: 'Rome', size: 3, off: false },
  { value: 'oslo', label: 'Oslo', size: 1, off: true },
  { value: 'lima', label: 'Lima', size: 10 },
  { value: 'bern', label: 'Bern' },
];
const countries = ['Jordan', 'New Jo', 'Banjo', 'Jo'];

const opened = async (props: Record<string, unknown>) => {
  const el = await create({ options: city, ...props });
  el.show();
  await settle(el);
  return el;
};
const shown = (el: WarSelect) =>
  labels(el).map((label) =>
    label.replace(/[☆★×✓\s]+$/g, '').replace(/^✓\s*/, ''),
  );
const search = async (props: Record<string, unknown>, query: string) => {
  const el = await opened({ options: countries, searchable: true, ...props });
  await type(el, query);
  return shown(el);
};
const sections = (el: WarSelect) =>
  el.getSections().map((s) => `${s.label}:${s.values.join(',')}`);

describe('sorting', () => {
  it('SELE-A20-F01 sorts by label and restores source order', async () => {
    const options = ['c', 'a', 'b'];
    const el = await opened({ options, sort: 'asc' });
    expect(shown(el)).toEqual(['a', 'b', 'c']);
    el.sort = 'desc';
    await settle(el);
    expect(shown(el)).toEqual(['c', 'b', 'a']);
    el.sort = 'none';
    await settle(el);
    expect(shown(el)).toEqual(options);
    expect(options).toEqual(['c', 'a', 'b']);
  });
  it('SELE-A20-F02 keeps source order for equal labels', async () => {
    const options = [2, 1, 3].map((id) => ({ value: id, label: 'Adapter' }));
    const el = await opened({ options, sort: 'asc' });
    expect(el.getOrderedOptions()).toEqual(options);
  });
  it('SELE-A20-F03 uses locale collation', async () => {
    const el = await opened({
      options: ['Item 10', 'Item 2'],
      sort: 'asc',
      collation: { numeric: true },
    });
    expect(shown(el)).toEqual(['Item 2', 'Item 10']);
  });
  it('SELE-A20-F04 sorts by field with missing values last or first', async () => {
    const el = await opened({ sortBy: 'size', sort: 'desc' });
    expect(shown(el)).toEqual(['Lima', 'Rome', 'Oslo', 'Bern']);
    el.sortNulls = 'first';
    await settle(el);
    expect(shown(el)[0]).toBe('Bern');
  });
  it('SELE-A20-F05 accepts a comparator', async () => {
    const order = ['S', 'M', 'L'];
    const el = await opened({
      options: ['L', 'S', 'M'],
      sortComparator: (a: string, b: string) =>
        order.indexOf(a) - order.indexOf(b),
    });
    expect(shown(el)).toEqual(order);
  });
  it('SELE-A20-F06 orders groups and their options apart', async () => {
    const options = [
      { label: 'B', options: ['z', 'y'] },
      { label: 'A', options: ['x', 'w'] },
    ];
    const el = await opened({ options, groupSort: 'asc' });
    expect(shown(el)).toEqual(['x', 'w', 'z', 'y']);
    el.sort = 'asc';
    await settle(el);
    expect(shown(el)).toEqual(['w', 'x', 'y', 'z']);
  });
  it('SELE-A20-F07 puts selected options first, on open or live', async () => {
    const el = await opened({
      multiple: true,
      value: ['lima'],
      selectedFirst: 'open',
    });
    expect(el.getOrderedOptions()[0]).toBe(city[2]);
    el.setValue(['bern']);
    await settle(el);
    expect(el.getOrderedOptions()[0]).toBe(city[2]);
    el.selectedFirst = 'live';
    await settle(el);
    expect(el.getOrderedOptions()[0]).toBe(city[3]);
  });
  it('SELE-A20-F08 moves disabled options to the end', async () => {
    const el = await opened({
      optionDisabled: 'off',
      disabledPosition: 'end',
    });
    expect(shown(el).at(-1)).toBe('Oslo');
  });
  it('SELE-A20-F09 pins values in a section', async () => {
    const el = await opened({ pinnedValues: ['bern', 'rome'] });
    expect(sections(el)).toEqual(['Pinned:bern,rome', 'All:oslo,lima']);
    el.showPinnedInList = true;
    expect(sections(el)[1]).toBe('All:rome,oslo,lima,bern');
  });
  it('SELE-A20-F10 lets the user pin with pointer and keyboard', async () => {
    const el = await opened({ allowPinning: true, maxPinned: 1 });
    const changes = events(el, 'war-pin-change');
    $(el, 'pin').click();
    await settle(el);
    expect(el.pinnedValues).toEqual(['rome']);
    expect(el.togglePin('lima')).toBe(false);
    $(el, 'trigger').dispatchEvent(
      new KeyboardEvent('keydown', { code: 'KeyP', altKey: true }),
    );
    expect(el.pinnedValues).toEqual([]);
    expect(changes).toHaveLength(2);
    expect(el.open).toBe(true);
  });
  it('SELE-A20-F11 lists recent choices, newest first, up to a limit', async () => {
    const el = await create({
      options: city,
      showRecent: true,
      recentLimit: 2,
    });
    for (const label of ['Rome', 'Lima', 'Bern']) await choose(el, label);
    expect(el.recentValues).toEqual(['bern', 'lima']);
    expect(sections(el)[0]).toBe('Recent:bern,lima');
  });
  it('SELE-A20-F12 restores history from storage or an adapter', async () => {
    const el = await create({ showRecent: true, recentStorage: 'local' });
    await choose(el, 'Cherry');
    const next = await create({ showRecent: true, recentStorage: 'local' });
    next.remove();
    document.body.append(next);
    expect(next.recentValues).toEqual(['cherry']);
    const set = vi.fn();
    const own = await create({
      showRecent: true,
      recentStorage: { get: () => [], set },
    });
    await choose(own, 'Apple');
    expect(set).toHaveBeenCalledWith(['apple']);
  });
  it('SELE-A20-F13 removes and clears recent entries', async () => {
    const el = await opened({
      showRecent: true,
      recentClearable: true,
      recentValues: ['rome', 'lima'],
    });
    $(el, 'recent-remove').click();
    expect(el.recentValues).toEqual(['lima']);
    await settle(el);
    $(el, 'recent-clear').click();
    expect(el.recentValues).toEqual([]);
  });
  it('SELE-A20-F14 orders sections and can repeat options', async () => {
    const el = await opened({
      showRecent: true,
      recentValues: ['rome'],
      pinnedValues: ['rome'],
      sectionOrder: ['recent', 'pinned', 'main'],
    });
    expect(sections(el)).toEqual(['Recent:rome', 'All:oslo,lima,bern']);
    el.repeatInSections = true;
    expect(sections(el).slice(0, 2)).toEqual(['Recent:rome', 'Pinned:rome']);
  });
  it('SELE-A20-F15 ranks exact, prefix, word and substring', async () => {
    expect(await search({ searchRanking: 'relevance' }, 'jo')).toEqual([
      'Jo',
      'Jordan',
      'New Jo',
      'Banjo',
    ]);
    expect(await search({}, 'jo')).toEqual(countries);
  });
  it('SELE-A20-F16 weighs search fields', async () => {
    const options = [
      { label: 'Alpha', alias: 'zed' },
      { label: 'Zed', alias: '' },
    ];
    const el = await opened({
      options,
      searchable: true,
      searchRanking: 'relevance',
      searchFields: [
        { key: 'label', weight: 2 },
        { key: 'alias', weight: 1 },
      ],
    });
    await type(el, 'zed');
    expect(shown(el)).toEqual(['Zed', 'Alpha']);
    el.searchFields = [
      { key: 'label', weight: 1 },
      { key: 'alias', weight: 0 },
    ];
    await settle(el);
    expect(shown(el)).toEqual(['Zed']);
  });
  it('SELE-A20-F17 uses a custom scorer with a minimum', async () => {
    const searchScorer = (option: string) =>
      option === 'Banjo' ? 9 : option === 'Jo' ? 1 : null;
    expect(await search({ searchScorer }, 'q')).toEqual(['Banjo', 'Jo']);
    expect(await search({ searchScorer, searchMinScore: 5 }, 'q')).toEqual([
      'Banjo',
    ]);
  });
  it('SELE-A20-F18 breaks ties as asked', async () => {
    const props = { options: ['abcd', 'abc'], searchRanking: 'relevance' };
    expect(await search(props, 'ab')).toEqual(['abcd', 'abc']);
    expect(
      await search({ ...props, searchTieBreaker: 'shorter' }, 'ab'),
    ).toEqual(['abc', 'abcd']);
  });
  it('SELE-A20-F19 boosts pinned results within or across tiers', async () => {
    const props = {
      searchRanking: 'relevance',
      pinnedValues: ['Jordan'],
      searchBoost: { pinned: 10 },
    };
    expect((await search(props, 'jo'))[0]).toBe('Jo');
    expect(
      (
        await search(
          { ...props, searchBoost: { pinned: 10, crossTier: true } },
          'jo',
        )
      )[0],
    ).toBe('Jordan');
  });
  it('SELE-A20-F20 switches the sort from the menu', async () => {
    const el = await opened({
      sortMenu: [
        { id: 'az', label: 'A-Z', sort: 'asc' },
        { id: 'big', label: 'Biggest', sort: 'desc', sortBy: 'size' },
      ],
    });
    const changes = events(el, 'war-sort-change');
    el.shadowRoot!.querySelector<HTMLElement>('[data-sort=big]')!.click();
    await settle(el);
    expect(shown(el)[0]).toBe('Lima');
    el.setActiveSort('az');
    await settle(el);
    expect(shown(el)[0]).toBe('Bern');
    expect(changes).toEqual([{ id: 'big' }, { id: 'az' }]);
  });
  it('SELE-A20-F21 hands the sort to the server', async () => {
    const loader = vi.fn(() => Promise.resolve(['b', 'a']));
    const el = await opened({
      loader,
      sort: 'asc',
      sortMode: 'server',
      activeSort: 'top',
    });
    expect(loader).toHaveBeenLastCalledWith(
      '',
      expect.objectContaining({ sort: 'top' }),
    );
    await settle(el);
    expect(shown(el)).toEqual(['b', 'a']);
    el.setActiveSort('new');
    expect(loader).toHaveBeenLastCalledWith(
      '',
      expect.objectContaining({ sort: 'new' }),
    );
  });
  it('SELE-A20-F22 orders the chosen values', async () => {
    const el = await create({
      options: city,
      multiple: true,
      tagOrder: 'label',
    });
    await choose(el, 'Rome');
    await choose(el, 'Bern');
    expect(el.getValue()).toEqual(['bern', 'rome']);
  });
  const reorder = () =>
    create({
      options: city,
      multiple: true,
      reorderableValues: true,
      value: ['rome', 'lima', 'bern'],
    });
  it('SELE-A20-F23 reorders chips by dragging', async () => {
    const el = await reorder();
    const tags = el.shadowRoot!.querySelectorAll('[part=tag]');
    const drop = new Event('drop', { cancelable: true }) as DragEvent;
    Object.defineProperty(drop, 'dataTransfer', {
      value: { getData: () => '0' },
    });
    const moves = events(el, 'war-reorder');
    tags[2]!.dispatchEvent(drop);
    expect(el.getValue()).toEqual(['lima', 'bern', 'rome']);
    expect(moves).toEqual([{ value: 'rome', from: 0, to: 2 }]);
  });
  it('SELE-A20-F24 reorders chips with Alt and arrows', async () => {
    const el = await reorder();
    $(el, 'tag-remove').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'End', altKey: true }),
    );
    await settle(el);
    expect(el.getValue()).toEqual(['lima', 'bern', 'rome']);
    expect(announced(el)).toBe('Rome moved');
  });
  it('SELE-A20-F25 keeps the active option through a reorder', async () => {
    const el = await opened({});
    await press(el, 'ArrowDown', 'ArrowDown');
    const before = active(el);
    el.sort = 'asc';
    await settle(el);
    expect(active(el)).toBe(before);
    el.resetActiveOnReorder = true;
    el.sort = 'desc';
    await settle(el);
    expect(active(el)).toBe('Rome');
  });
  it('SELE-A20-F26 sorts a large list only when inputs change', async () => {
    const options = Array.from({ length: 20000 }, (_, i) => `Row ${i}`);
    const el = await opened({ options, sort: 'desc', virtual: true });
    const runs = el.sortRuns;
    el.hide();
    el.show();
    await settle(el);
    expect(el.sortRuns).toBe(runs);
    expect(labels(el).length).toBeLessThan(60);
  });
  it('SELE-A20-F27 reads and drives the order from code', async () => {
    const el = await create({
      options: city,
      multiple: true,
      value: ['rome', 'lima'],
    });
    expect(el.reorderValues(1, 0)).toBe(true);
    expect(el.getValue()).toEqual(['lima', 'rome']);
    city.reverse();
    el.sort = 'asc';
    el.refreshSort();
    expect((el.getOrderedOptions()[0] as { label: string }).label).toBe('Bern');
    city.reverse();
  });
});
