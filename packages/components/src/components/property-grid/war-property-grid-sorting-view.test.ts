import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createGrid,
  getHeadings,
  getLabels,
  groupedDescriptors as grouped,
} from './property-grid-test-utils.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('war-property-grid sorted view', () => {
  it('PROP-A05-F06 puts listed categories first, ties as they appear', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    const grid = await createGrid({
      descriptors: grouped,
      value: { a: 1, b: 2, c: 3, d: 4 },
      categoryOrder: { Art: 1, Gone: 0 },
      sorting: { categoryMode: 'firstAppearance' },
    });
    expect(getHeadings(grid)).toEqual(['Art', 'Zoo', 'Misc']);
    grid.categoryOrder = { Zoo: 1, Art: 1 };
    await grid.updateComplete;
    expect(getHeadings(grid)).toEqual(['Zoo', 'Art', 'Misc']);
    grid.categoryOrder = ['Zoo', 'Art', 'Zoo'];
    await grid.updateComplete;
    expect(getHeadings(grid)).toEqual(['Art', 'Zoo', 'Misc']);
    expect(warn.mock.calls.join()).toContain('names "Zoo" twice');
    warn.mockRestore();
    setDevMode(false);
  });

  it('PROP-A05-F16 sorts nested rows by their own mode', async () => {
    const value = { zed: { beta: 1, alpha: { two: 2, one: 1 } }, ace: 1 };
    const open = { expanded: true };
    const grid = await createGrid({
      descriptors: {
        zed: { ...open, properties: { alpha: open } },
        ace: {},
      },
      value,
    });
    const before = ['Zed', 'Beta', 'Alpha', 'Two', 'One', 'Ace'];
    expect(getLabels(grid)).toEqual(before);
    grid.sorting = { childMode: 'alphabetical' };
    await grid.updateComplete;
    const sorted = ['Zed', 'Alpha', 'One', 'Two', 'Beta', 'Ace'];
    expect(getLabels(grid)).toEqual(sorted);
    grid.sortMode = 'alphabetical';
    grid.sorting = { childMode: 'inherit' };
    grid.descriptors = {
      zed: {
        ...open,
        childSortMode: 'declaration',
        properties: { alpha: open },
      },
      ace: {},
    };
    await grid.updateComplete;
    const kept = ['Ace', 'Zed', 'Beta', 'Alpha', 'Two', 'One'];
    expect(getLabels(grid)).toEqual(kept);
  });

  it('PROP-A05-F17 keeps the order of rows and headings in a search', async () => {
    const grid = await createGrid({
      descriptors: {
        one: { category: 'Zoo' },
        two: { category: 'Art' },
        tree: { category: 'Zoo' },
      },
      value: { one: 1, two: 2, tree: 3 },
      sorting: { categoryMode: 'firstAppearance' },
    });
    expect(getHeadings(grid)).toEqual(['Zoo', 'Art']);
    grid.search = 't';
    await grid.updateComplete;
    expect(getHeadings(grid)).toEqual(['Zoo', 'Art']);
    grid.search = 'tw';
    await grid.updateComplete;
    expect(getHeadings(grid)).toEqual(['Art']);
    grid.search = '';
    await grid.updateComplete;
    expect(getHeadings(grid)).toEqual(['Zoo', 'Art']);
  });

  it('PROP-A05-F22 announces each new order once', async () => {
    const grid = await createGrid({
      descriptors: grouped,
      value: { a: 1, b: 2, c: 3, d: 4 },
      sorting: { announce: true },
    });
    const getSaid = () =>
      document.querySelector('[data-war-live-region="polite"]')!.textContent;
    expect(getSaid()).not.toContain('Sorted by');
    grid.sortMode = 'alphabetical';
    await vi.waitFor(() =>
      expect(getSaid()).toContain('Sorted by name, ascending. Groups: 3'),
    );
    grid.sorting = {
      announce: true,
      direction: 'desc',
      announcement: '{direction}/{mode}/{groupCount}/{other}',
    };
    await vi.waitFor(() =>
      expect(getSaid()).toContain('descending/name/3/{other}'),
    );
  });

  it('PROP-A05-F27 keeps the row order right to left', async () => {
    const grid = await createGrid({
      sortMode: 'alphabetical',
      value: { b: 1, a: 2 },
    });
    grid.dir = 'rtl';
    grid.lang = 'ar';
    grid.requestUpdate();
    await grid.updateComplete;
    expect(getLabels(grid)).toEqual(['A', 'B']);
  });
});
