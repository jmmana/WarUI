import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createGrid,
  getLabels,
  getRoot,
  groupedDescriptors,
} from './property-grid-test-utils.js';

afterEach(() => {
  document.body.innerHTML = '';
});

type Grid = Parameters<typeof getRoot>[0];

const getSort = (grid: Grid) =>
  getRoot(grid)
    .querySelector('[role="columnheader"]')
    ?.getAttribute('aria-sort') ?? null;

const read = (grid: Grid, name: string) =>
  [...getRoot(grid).querySelectorAll('[data-row]')].map((row) =>
    Number(row.getAttribute(name)),
  );

describe('war-property-grid sorting for screen readers', () => {
  it('PROP-A05-F02 F09 F11 say how the name column is sorted', async () => {
    const grid = await createGrid({ value: { b: 1, a: 2 } });
    expect(getSort(grid)).toBeNull();
    const change = async (set: () => void) => {
      set();
      await grid.updateComplete;
      return getSort(grid);
    };
    expect(await change(() => (grid.sortMode = 'alphabetical'))).toBe(
      'ascending',
    );
    expect(await change(() => (grid.sorting = { direction: 'desc' }))).toBe(
      'descending',
    );
    expect(await change(() => (grid.sortMode = 'order'))).toBe('descending');
    expect(await change(() => (grid.sortMode = 'custom'))).toBe('other');
    expect(await change(() => (grid.sortMode = 'declaration'))).toBeNull();
  });

  it('PROP-A05-F25 says nothing when categories are sorted apart', async () => {
    const grid = await createGrid({
      sortMode: 'alphabetical',
      descriptors: groupedDescriptors,
      value: { a: 1, b: 2, c: 3, d: 4 },
    });
    expect(getSort(grid)).toBe('ascending');
    grid.sorting = { categories: { Zoo: { sortMode: 'declaration' } } };
    await grid.updateComplete;
    expect(getSort(grid)).toBeNull();
  });

  it('PROP-A05-F05 F16 count the rows and their places', async () => {
    const grid = await createGrid({
      sortMode: 'alphabetical',
      descriptors: { z: { expanded: true } },
      value: { z: { b: 1, a: 2 }, m: 3 },
    });
    expect(getLabels(grid)).toEqual(['M', 'Z', 'A', 'B']);
    expect(read(grid, 'aria-rowindex')).toEqual([2, 3, 4, 5]);
    expect(read(grid, 'aria-posinset')).toEqual([1, 2, 1, 2]);
    expect(read(grid, 'aria-setsize')).toEqual([2, 2, 2, 2]);
    expect(read(grid, 'aria-level')).toEqual([1, 1, 2, 2]);
    const tree = getRoot(grid).querySelector('[role="treegrid"]')!;
    expect(tree.getAttribute('aria-rowcount')).toBe('5');
    grid.search = 'm';
    await grid.updateComplete;
    expect(tree.getAttribute('aria-rowcount')).toBe('2');
  });

  it('PROP-A05-F23 names how many objects are edited', async () => {
    const grid = await createGrid({ targets: [{ a: 1 }, { a: 2 }] });
    const label = getRoot(grid)
      .querySelector('[role="treegrid"]')!
      .getAttribute('aria-label');
    expect(label).toBe('Properties. Editing 2 objects');
  });

  it('PROP-A05-F16 warns of a value inside itself', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    const node: { self?: object } = {};
    node.self = node;
    await createGrid({ value: { node }, descriptors: {} });
    const grid = document.querySelector('war-property-grid')!;
    await grid.expandAll();
    await grid.updateComplete;
    expect(warn.mock.calls.join()).toContain('Circular reference');
    warn.mockRestore();
    setDevMode(false);
  });

  it('PROP-A05-F27 sorts mixed scripts with the collator', async () => {
    const labels = ['بحث', 'Zoom', 'ألف', 'Alpha'];
    const grid = await createGrid({
      sortMode: 'alphabetical',
      descriptors: Object.fromEntries(
        labels.map((label, i) => [`k${i}`, { label }]),
      ),
      value: { k0: 1, k1: 2, k2: 3, k3: 4 },
    });
    grid.lang = 'ar';
    grid.requestUpdate();
    await grid.updateComplete;
    const collator = new Intl.Collator('ar', { sensitivity: 'accent' });
    expect(getLabels(grid)).toEqual([...labels].sort(collator.compare));
    const names = getRoot(grid).querySelectorAll('[part="name"] [dir="auto"]');
    expect(names).toHaveLength(4);
  });

  it('PROP-A05-F02 keeps labels that differ only in case as declared', async () => {
    const grid = await createGrid({
      sortMode: 'alphabetical',
      descriptors: {
        a: { label: 'name' },
        b: { label: 'Name' },
        c: { label: 'NAME' },
      },
      value: { a: 1, b: 2, c: 3 },
    });
    expect(getLabels(grid)).toEqual(['name', 'Name', 'NAME']);
  });
});
