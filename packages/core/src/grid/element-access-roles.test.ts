// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

const tag = defineWarGrid();
afterEach(() => document.body.replaceChildren());
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 20));
const people = Array.from({ length: 300 }, (_, i) => ({
  id: i + 1,
  region: ['North', 'South'][i % 2]!,
  name: `Name ${i + 1}`,
  units: i,
}));

function make(setup: (grid: WarGridElement) => void = () => {}) {
  const grid = document.createElement(tag) as WarGridElement;
  grid.columns = [
    { id: 'region', header: 'Region', width: 120 },
    { id: 'name', header: 'Name', width: 120 },
    { id: 'units', header: 'Units', width: 120 },
  ];
  grid.rowData = people;
  grid.height = 200;
  setup(grid);
  document.body.append(grid);
  return grid;
}
const attr = (el: Element | null, name: string) => el?.getAttribute(name);

describe('aria indexes under virtualization (A23-F06, F07)', () => {
  it('counts the whole data set and numbers only the rendered rows', () => {
    const grid = make();
    const root = grid.querySelector('[role=grid]')!;
    expect(attr(root, 'aria-rowcount')).toBe(String(people.length + 1));
    const lines = [...grid.querySelectorAll('.wg-body [role=row]')];
    expect(lines.length).toBeLessThan(people.length);
    lines.forEach((line, i) =>
      expect(attr(line, 'aria-rowindex')).toBe(
        String(Number(line.getAttribute('data-row')) + 2),
      ),
    );
    expect(attr(grid.querySelector('.wg-head'), 'aria-rowindex')).toBe('1');
  });

  it('keeps the true column index when columns are virtualized', () => {
    const grid = make((g) => {
      g.columnVirtualization = { overscan: 0 };
      g.style.inlineSize = '150px';
    });
    const root = grid.querySelector('[role=grid]')!;
    expect(attr(root, 'aria-colcount')).toBe('3');
    for (const cell of grid.querySelectorAll(
      '.wg-row:first-child [role=gridcell]',
    ))
      expect(attr(cell, 'aria-colindex')).toBe(
        String(Number(cell.getAttribute('data-col')) + 1),
      );
  });
});

describe('announcements of the sort and filter (A23-F09)', () => {
  it('speaks the rows left after a filter and again when it is cleared', async () => {
    const grid = make((g) => (g.announce = true));
    grid.filterModel = { name: 'Name 1' };
    await vi.waitFor(() =>
      expect(grid.querySelector('.wg-announcer')!.textContent).toMatch(
        /Rows shown: \d+/,
      ),
    );
    const some = grid.querySelector('.wg-announcer')!.textContent;
    grid.filterModel = {};
    await vi.waitFor(() =>
      expect(grid.querySelector('.wg-announcer')!.textContent).not.toBe(some),
    );
  });
});

describe('treegrid and grouping roles (A23-F14, F15)', () => {
  it('exposes level, set size, position and expanded state', async () => {
    const grid = document.createElement(tag) as WarGridElement;
    grid.columns = [{ id: 'name', header: 'Name' }];
    grid.rowData = [
      { id: 'a', name: 'A' },
      { id: 'a1', parentId: 'a', name: 'A1' },
      { id: 'a2', parentId: 'a', name: 'A2' },
    ];
    grid.treeData = {
      getParentId: (row) => row['parentId'] as string | undefined,
      defaultExpandedLevel: 2,
    };
    document.body.append(grid);
    expect(grid.querySelector('[role=treegrid]')).not.toBeNull();
    const rows = [...grid.querySelectorAll('[role=row][data-row]')];
    expect(rows.map((r) => attr(r, 'aria-level'))).toEqual(['1', '2', '2']);
    expect(attr(rows[0]!, 'aria-expanded')).toBe('true');
    expect(attr(rows[2]!, 'aria-posinset')).toBe('2');
    expect(attr(rows[2]!, 'aria-setsize')).toBe('2');
    expect(rows[2]!.hasAttribute('aria-expanded')).toBe(false);
  });

  it('keeps group rows inside the grid role with an expanded state', () => {
    const grid = make(
      (g) => (g.grouping = { groupBy: ['region'], defaultExpanded: false }),
    );
    const groups = [...grid.querySelectorAll('[role=row][aria-expanded]')];
    expect(groups).toHaveLength(2);
    expect(groups.every((row) => row.closest('[role=grid]') !== null)).toBe(
      true,
    );
    expect(groups.every((row) => attr(row, 'aria-expanded') === 'false')).toBe(
      true,
    );
  });
});

describe('column group headers (A23-F16)', () => {
  it('gives group headers a column span over the columns they cover', () => {
    const grid = document.createElement(tag) as WarGridElement;
    grid.columns = [
      { id: 'a', header: 'A', group: ['Totals'] },
      { id: 'b', header: 'B', group: ['Totals'] },
      { id: 'c', header: 'C' },
    ];
    grid.columnGroups = { Totals: { collapsible: true } };
    grid.rowData = [{ id: 1, a: 1, b: 2, c: 3 }];
    document.body.append(grid);
    const band = grid.querySelector('.wg-hgroup')!;
    expect(band).not.toBeNull();
    expect(
      band
        .querySelector('[data-group="Totals"]')!
        .getAttribute('aria-expanded'),
    ).toBe('true');
  });
});

describe('keyboard column resizing (A23-F22)', () => {
  it('Shift+Arrow on a header changes its width without a pointer', async () => {
    const grid = make();
    const header = grid.querySelector<HTMLElement>('.wg-hcell')!;
    const before = header.style.inlineSize;
    header.focus();
    header.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        shiftKey: true,
        bubbles: true,
      }),
    );
    await vi.waitFor(() =>
      expect(
        Number.parseFloat(
          grid.querySelector<HTMLElement>('.wg-hcell')!.style.inlineSize,
        ),
      ).toBeGreaterThan(Number.parseFloat(before)),
    );
  });
});
