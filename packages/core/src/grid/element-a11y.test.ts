// @vitest-environment happy-dom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

type Row = Record<string, unknown>;

beforeAll(() => defineWarGrid());
afterEach(() => document.body.replaceChildren());

function mount(setup: (grid: WarGridElement<Row>) => void) {
  const grid = document.createElement('war-grid') as WarGridElement<Row>;
  grid.columns = [{ id: 'name', field: 'name', header: 'Name' }];
  grid.rowData = [{ name: 'Bo' }, { name: 'Ana' }];
  setup(grid);
  document.body.append(grid);
  return grid;
}

const root = (grid: Element) => grid.querySelector('[role=grid]')!;
const text = (grid: Element, attribute: string) =>
  document.getElementById(root(grid).getAttribute(attribute) ?? '')
    ?.textContent;

describe('<war-grid> accessibility properties', () => {
  it('names the grid by its caption and describes it', () => {
    const grid = mount((element) => {
      element.caption = 'Invoices';
      element.description = 'Waiting for payment';
    });
    expect(text(grid, 'aria-labelledby')).toBe('Invoices');
    expect(text(grid, 'aria-describedby')).toBe('Waiting for payment');
    grid.caption = undefined;
    expect(root(grid).hasAttribute('aria-labelledby')).toBe(false);
    expect(grid.querySelectorAll('.wg-caption')).toHaveLength(0);
  });

  it('keeps an explicit label over the caption', () => {
    const grid = mount((element) => {
      element.label = 'Billing';
      element.caption = 'Invoices';
    });
    expect(root(grid).getAttribute('aria-label')).toBe('Billing');
    expect(root(grid).hasAttribute('aria-labelledby')).toBe(false);
  });

  it('announces sort and filter changes in the locale', async () => {
    const grid = mount((element) => {
      element.announce = true;
      element.locale = 'es';
    });
    const region = () => grid.querySelector('.wg-announcer')!.textContent;
    grid.api!.setSort([{ columnId: 'name', direction: 'asc' }]);
    await vi.waitFor(() =>
      expect(region()).toBe('Ordenado por Name, ascendente'),
    );
    grid.filterModel = { name: 'an' };
    await vi.waitFor(() => expect(region()).toBe('Filas visibles: 1'));
  });
});
