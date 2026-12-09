// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

const mount = () => {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement;
  const quarter = (id: string, q: string, show?: 'open' | 'closed') => ({
    id,
    field: id,
    header: id,
    group: ['2027', q],
    ...(show && { groupShow: show }),
  });
  grid.columns = [
    { id: 'name', field: 'name', header: 'name' },
    quarter('jan', 'Q1', 'open'),
    quarter('feb', 'Q1', 'open'),
    quarter('q1', 'Q1', 'closed'),
    quarter('apr', 'Q2'),
    quarter('may', 'Q2'),
  ];
  grid.columnGroups = {
    '2027': { collapsible: true },
    '2027/Q1': { collapsible: true, collapsed: true },
  };
  grid.rowData = [{ id: 1, name: 'a' }];
  document.body.append(grid);
  return grid;
};
const shown = (grid: WarGridElement) =>
  [...grid.querySelectorAll('[role=columnheader] > .wg-label')].map(
    (label) => label.textContent,
  );
const button = (grid: WarGridElement, key: string) =>
  grid.querySelector<HTMLButtonElement>(`[data-group="${key}"]`)!;

afterEach(() => document.body.replaceChildren());

describe('multi-level column groups on <war-grid>', () => {
  it('draws one band per level and starts collapsed', () => {
    const grid = mount();
    expect(shown(grid)).toEqual(['name', 'q1', 'apr', 'may']);
    expect(grid.querySelectorAll('.wg-hgroup')).toHaveLength(3);
    expect(button(grid, '2027/Q1').getAttribute('aria-expanded')).toBe('false');
  });

  it('expands, collapses and reports it, keeping the sort', () => {
    const grid = mount();
    const changed = vi.fn();
    grid.addEventListener('war-column-group-change', changed);
    grid.api!.setSort([{ columnId: 'name', direction: 'desc' }]);
    button(grid, '2027/Q1').click();
    expect(shown(grid)).toEqual(['name', 'jan', 'feb', 'apr', 'may']);
    button(grid, '2027').click();
    expect(shown(grid)).toEqual(['name', 'jan']);
    grid.toggleColumnGroup('2027');
    expect(shown(grid)).toEqual(['name', 'jan', 'feb', 'apr', 'may']);
    expect(grid.api!.getSortModel()).toHaveLength(1);
    expect(changed).toHaveBeenCalledTimes(3);
  });
});
