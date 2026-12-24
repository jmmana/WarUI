import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid, getLabels, getRoot } from './property-grid-test-utils.js';

afterEach(() => {
  document.body.innerHTML = '';
});

type Grid = Parameters<typeof getRoot>[0];

const getRowElement = (grid: Grid, key: string) =>
  getRoot(grid).querySelector<HTMLElement>(`[data-row='["${key}"]']`)!;

const getFocused = (grid: Grid) =>
  (getRoot(grid).activeElement as HTMLElement | null)?.dataset.row;

const value = { width: 1, height: 2, color: 3 };

async function draw(grid: Grid): Promise<void> {
  await grid.updateComplete;
  await Promise.resolve();
}

describe('war-property-grid selection', () => {
  it('PROP-A05-F21 keeps the selection and the focus on a re-sort', async () => {
    const grid = await createGrid({ value });
    const changes: unknown[] = [];
    grid.addEventListener('war-selection-change', (e) =>
      changes.push((e as CustomEvent).detail),
    );
    getRowElement(grid, 'width').focus();
    await draw(grid);
    expect(grid.selectedProperty).toBe('width');
    grid.sortMode = 'alphabetical';
    await draw(grid);
    expect(getLabels(grid)).toEqual(['Color', 'Height', 'Width']);
    expect(grid.selectedProperty).toBe('width');
    expect(getFocused(grid)).toBe('["width"]');
    expect(getRowElement(grid, 'width').tabIndex).toBe(0);
    expect(changes).toEqual([{ selectedProperty: 'width' }]);
  });

  it('PROP-A05-F21 scrolls to it and opens its category', async () => {
    const scroll = vi.fn();
    HTMLElement.prototype.scrollIntoView = scroll;
    const grid = await createGrid({
      value,
      descriptors: { width: { category: 'Size' } },
      groupByCategory: false,
      sorting: { scrollSelected: true },
    });
    await grid.collapseCategory('Size');
    grid.selectedProperty = 'width';
    await draw(grid);
    expect(scroll).toHaveBeenCalled();
    scroll.mockClear();
    grid.groupByCategory = true;
    await draw(grid);
    await draw(grid);
    expect(getRowElement(grid, 'width')).not.toBeNull();
    grid.sortMode = 'alphabetical';
    await draw(grid);
    expect(scroll).toHaveBeenCalled();
  });

  it('PROP-A05-F21 focuses the grid when a search drops the row', async () => {
    const grid = await createGrid({ value });
    getRowElement(grid, 'width').focus();
    await draw(grid);
    grid.search = 'color';
    await draw(grid);
    expect(grid.selectedProperty).toBe('width');
    expect(getRoot(grid).activeElement?.getAttribute('part')).toBe('grid');
  });

  it('PROP-A05-F12 keeps the focus when headings change places', async () => {
    const grid = await createGrid({
      value,
      descriptors: {
        width: { category: 'B' },
        height: { category: 'B' },
        color: { category: 'A' },
      },
    });
    getRowElement(grid, 'color').focus();
    await draw(grid);
    grid.sorting = {
      categoryComparator: (a, b) => b.properties.length - a.properties.length,
    };
    await draw(grid);
    expect(getFocused(grid)).toBe('["color"]');
  });

  it('PROP-A05-F24 puts an added property in its place', async () => {
    const grid = await createGrid({
      value: { b: 1, d: 2 },
      sortMode: 'alphabetical',
    });
    const events: unknown[] = [];
    grid.addEventListener('war-properties-change', (e) =>
      events.push((e as CustomEvent).detail),
    );
    getRowElement(grid, 'd').focus();
    await draw(grid);
    await Promise.all([grid.addProperty('c', 3), grid.addProperty('a', 4)]);
    await draw(grid);
    expect(getLabels(grid)).toEqual(['A', 'B', 'C', 'D']);
    expect(getFocused(grid)).toBe('["d"]');
    expect(events).toEqual([{ added: ['c', 'a'], removed: [] }]);
    expect(getRowElement(grid, 'c').getAttribute('part')).toContain('added');
    await expect(grid.addProperty('a', 0)).rejects.toThrow('exists already');
    grid.sortMode = 'declaration';
    await draw(grid);
    expect(getLabels(grid)).toEqual(['B', 'D', 'C', 'A']);
  });

  it('PROP-A05-F24 hands the focus on and drops an empty category', async () => {
    const grid = await createGrid({
      value: { a: 1, b: 2, c: 3 },
      descriptors: { b: { category: 'Only' } },
    });
    getRowElement(grid, 'a').focus();
    await draw(grid);
    expect(await grid.removeProperty('a')).toBe(true);
    await draw(grid);
    expect(getFocused(grid)).toBeDefined();
    expect(await grid.removeProperty('b')).toBe(true);
    await draw(grid);
    expect(getRoot(grid).querySelector('[part="category"]')).toBeNull();
    expect(await grid.removeProperty('b')).toBe(false);
  });

  it('PROP-A05-F21 opens the closed section a row went to', async () => {
    const grid = await createGrid({
      value,
      descriptors: { width: { category: 'Misc' } },
      sorting: { pinned: ['height'] },
    });
    await grid.collapseCategory('Pinned');
    await grid.collapseCategory('Misc\u0000');
    for (const key of ['height', 'color']) {
      grid.selectedProperty = key;
      await draw(grid);
      await draw(grid);
      expect(getRowElement(grid, key)).not.toBeNull();
    }
  });

  it('PROP-A05-F21 reads and writes a key with a dot', async () => {
    const grid = await createGrid({ value: { 'a.b': 1, c: 2 } });
    getRoot(grid).querySelector<HTMLElement>(`[data-row='["a.b"]']`)!.focus();
    await draw(grid);
    expect(grid.selectedProperty).toBe("['a.b']");
    grid.selectedProperty = 'c';
    await draw(grid);
    grid.selectedProperty = "['a.b']";
    await draw(grid);
    const row =
      getRoot(grid).querySelector<HTMLElement>(`[data-row='["a.b"]']`)!;
    expect(row.tabIndex).toBe(0);
  });
});
