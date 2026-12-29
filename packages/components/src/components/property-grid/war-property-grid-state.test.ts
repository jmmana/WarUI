import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createGrid,
  getHeadings,
  getLabels,
} from './property-grid-test-utils.js';

afterEach(() => {
  document.body.innerHTML = '';
  localStorage.clear();
});

type Grid = Awaited<ReturnType<typeof createGrid>>;

async function draw(grid: Grid): Promise<void> {
  await grid.updateComplete;
  await Promise.resolve();
  await grid.updateComplete;
}

const value = { width: 1, color: 'a', height: 2 };
const descriptors = {
  width: { category: 'Size' },
  height: { category: 'Size' },
  color: { category: 'Look' },
};
const persisted = { persistState: true, persistKey: 'test-view' };

describe('war-property-grid sort state', () => {
  it('PROP-A05-F20 gives the state back and takes it', async () => {
    const grid = await createGrid({ value, descriptors });
    await grid.collapseCategory('Look');
    grid.sorting = { pinned: ['height'], direction: 'desc' };
    await grid.setSortMode('categorizedAlphabetical');
    const state = grid.getState();
    expect(state).toEqual({
      version: 1,
      sortMode: 'categorizedAlphabetical',
      sortDirection: 'desc',
      categorySortMode: 'firstAppearance',
      pinned: ['height'],
      categoryExpanded: { Look: false, Pinned: true, Size: true },
      expandedCategories: ['Pinned', 'Size'],
      expandedPaths: [],
      splitterWidth: 40,
      searchText: '',
      scroll: { top: 0 },
    });
    const other = await createGrid({ value, descriptors });
    const restored: unknown[] = [];
    other.addEventListener('war-state-restored', (e) =>
      restored.push((e as CustomEvent).detail),
    );
    expect(await other.setState(state)).toBe(true);
    await draw(other);
    expect(other.getState()).toEqual(state);
    expect(restored).toEqual([{ state }]);
    expect(await other.setState('nothing' as never)).toBe(false);
  });

  it('PROP-A05-F20 drops what is gone and ignores what it does not know', async () => {
    const grid = await createGrid({ value });
    await grid.setState({
      version: 1,
      pinned: ['gone', 'color'],
      sortMode: 'sideways' as never,
      extra: 1,
      categoryExpanded: { Gone: false },
    } as never);
    await draw(grid);
    expect(grid.getState().pinned).toEqual(['color']);
    expect(grid.getState().categoryExpanded).toEqual({});
    expect(getLabels(grid)).toEqual(['Color', 'Width', 'Height']);
    expect(grid.getSortMode()).toBe('declaration');
  });

  it('PROP-A05-F20 keeps nothing unless asked', async () => {
    const grid = await createGrid({ value });
    await grid.setSortMode('alphabetical');
    await draw(grid);
    expect(localStorage.length).toBe(0);
  });

  it('PROP-A05-F20 saves in localStorage and restores on the next visit', async () => {
    const first = await createGrid({
      value,
      descriptors,
      sorting: persisted,
    });
    await first.setSortMode('alphabetical');
    await draw(first);
    expect(localStorage.getItem('test-view')).toContain('alphabetical');
    const next = await createGrid({ value, descriptors, sorting: persisted });
    await draw(next);
    expect(next.getSortMode()).toBe('alphabetical');
    expect(getHeadings(next)).toEqual([]);
  });

  it('PROP-A05-F20 throws away a corrupted text with a warning', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    localStorage.setItem('test-view', '{oops');
    const grid = await createGrid({ value, sorting: persisted });
    await draw(grid);
    expect(warn.mock.calls.join()).toContain('is not JSON');
    expect(localStorage.getItem('test-view')).toContain('"version":1');
    warn.mockRestore();
    setDevMode(false);
  });

  it('PROP-A05-F20 takes only a state of version 1', async () => {
    const grid = await createGrid({ value });
    for (const bad of [{}, [], { version: 2 }, 'x', null])
      expect(await grid.setState(bad as never)).toBe(false);
  });

  it('PROP-A05-F20 builds the state again only when it changed', async () => {
    let calls = 0;
    const count = async (extra: object) => {
      const grid = await createGrid({
        value,
        sortMode: 'custom',
        sorting: { ...extra, comparator: () => (calls++, 0) },
      });
      await draw(grid);
      calls = 0;
      grid.requestUpdate();
      await draw(grid);
      return calls;
    };
    expect(await count(persisted)).toBe(await count({}));
  });
});
