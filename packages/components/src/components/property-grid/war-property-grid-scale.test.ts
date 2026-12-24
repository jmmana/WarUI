import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { createGrid, getLabels, getRoot } from './property-grid-test-utils.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
  setDevMode(false);
});

const createValue = (count: number) =>
  Object.fromEntries(
    Array.from({ length: count }, (_, i) => [`field${(i * 7) % count}`, i]),
  );

const getRows = (grid: Parameters<typeof getRoot>[0]) =>
  getRoot(grid).querySelectorAll('[data-row]');

describe('war-property-grid at scale', () => {
  it('PROP-A05-F26 draws only the rows in view, and counts them all', async () => {
    const grid = await createGrid({
      value: createValue(5000),
      virtualization: true,
    });
    await grid.updateComplete;
    expect(getRows(grid).length).toBeLessThan(60);
    const table = getRoot(grid).querySelector('[role="treegrid"]')!;
    expect(table.getAttribute('aria-rowcount')).toBe('5000');
    const scroller = getRoot(grid).querySelector<HTMLElement>('.scroller')!;
    scroller.scrollTop = 36_000;
    scroller.dispatchEvent(new Event('scroll'));
    await grid.updateComplete;
    expect(
      [...getRows(grid)].map((row) => row.getAttribute('aria-rowindex')),
    ).toContain('1001');
    const start = performance.now();
    await grid.setSortMode('alphabetical');
    await grid.updateComplete;
    // The budget of 100 ms is measured in real browsers; this only guards.
    expect(performance.now() - start).toBeLessThan(2000);
    await grid.focusProperty('field4999');
    expect(getRoot(grid).activeElement?.textContent).toContain('4999');
  });

  it('PROP-A05-F26 does not collate again for a search', async () => {
    const compare = vi.spyOn(Intl.Collator.prototype, 'compare', 'get');
    const grid = await createGrid({
      value: createValue(50),
      sortMode: 'alphabetical',
    });
    expect(compare).toHaveBeenCalled();
    compare.mockClear();
    grid.search = 'field1';
    await grid.updateComplete;
    expect(getLabels(grid).length).toBeGreaterThan(1);
    expect(compare).not.toHaveBeenCalled();
  });

  it('PROP-A05-F26 warns of a slow comparator', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    let now = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => (now += 300));
    await createGrid({
      value: createValue(3),
      sortMode: 'custom',
      sorting: { comparator: () => 0 },
    });
    expect(warn.mock.calls.join()).toContain('sorting.comparator took');
  });
});
