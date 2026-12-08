import { afterEach, describe, expect, it } from 'vitest';
import { createGrid } from '../create-grid.js';
import { gridViewCss } from './grid-view-styles.js';
import { mountGridView } from './grid-view.js';

interface Item {
  id: number;
  name: string;
  qty: number;
}

const items = (count: number): Item[] =>
  Array.from({ length: count }, (_, id) => ({
    id,
    name: `Item ${String(count - id).padStart(4, '0')}`,
    qty: id * 2,
  }));

const make = (count = 200) =>
  createGrid<Item>({
    batching: 'sync',
    getRowId: (row) => String(row.id),
    defaultColDef: { sortable: true },
    rows: items(count),
    columns: [
      { id: 'id', field: 'id', header: 'Id' },
      { id: 'name', field: 'name', header: 'Name' },
      { id: 'qty', field: 'qty', header: 'Quantity' },
    ],
  });

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

const host = () => {
  const el = document.createElement('div');
  document.body.append(el);
  return el;
};

describe('mountGridView', () => {
  afterEach(() => document.body.replaceChildren());

  it('draws an ARIA grid with a windowed body', () => {
    const view = mountGridView(host(), make(), { label: 'Stock' });
    const grid = view.gridElement;
    expect(grid.getAttribute('role')).toBe('grid');
    expect(grid.getAttribute('aria-label')).toBe('Stock');
    expect(grid.getAttribute('aria-rowcount')).toBe('201');
    expect(grid.getAttribute('aria-colcount')).toBe('3');
    expect(grid.getAttribute('aria-multiselectable')).toBe('true');
    expect(grid.querySelectorAll('[role=columnheader]')).toHaveLength(3);
    const rows = grid.querySelectorAll('.wg-body [role=row]');
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.length).toBeLessThan(60);
    expect(rows[0]?.getAttribute('aria-rowindex')).toBe('2');
    expect(grid.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
  });

  it('injects its stylesheet once and uses no color literals', () => {
    const first = host();
    mountGridView(first, make(5), { label: 'A' });
    mountGridView(host(), make(5), { label: 'B' });
    expect(
      document.head.querySelectorAll('style[data-war-grid-view]'),
    ).toHaveLength(1);
    expect(gridViewCss).not.toMatch(/#[\da-f]{3,8}\b|\b(?:rgb|hsl)a?\(/i);
  });

  it('puts the stylesheet in the shadow root that contains the grid', () => {
    const outer = host();
    const shadow = outer.attachShadow({ mode: 'open' });
    const inner = document.createElement('div');
    shadow.append(inner);
    mountGridView(inner, make(5), { label: 'Shadow' });
    expect(shadow.querySelectorAll('style[data-war-grid-view]')).toHaveLength(
      1,
    );
  });

  it('sorts from the header with click and keyboard', async () => {
    const grid = make();
    const view = mountGridView(host(), grid, { label: 'Stock' });
    const header = (text: string) =>
      [
        ...view.gridElement.querySelectorAll<HTMLElement>(
          '[role=columnheader]',
        ),
      ].find((cell) => cell.textContent?.startsWith(text));
    header('Name')?.click();
    await flush();
    expect(header('Name')?.getAttribute('aria-sort')).toBe('ascending');
    expect(grid.getSortModel()).toEqual([
      { columnId: 'name', direction: 'asc' },
    ]);
    header('Name')?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await flush();
    expect(header('Name')?.getAttribute('aria-sort')).toBe('descending');
  });

  it('selects rows with click, Ctrl+click and Space', async () => {
    const grid = make();
    const view = mountGridView(host(), grid, { label: 'Stock' });
    const cell = (row: number) =>
      view.gridElement.querySelector<HTMLElement>(
        `[data-row="${row}"] [data-col="1"]`,
      );
    cell(1)?.click();
    cell(3)?.dispatchEvent(
      new MouseEvent('click', { bubbles: true, ctrlKey: true }),
    );
    await flush();
    expect(grid.getState().selection.rowIds).toEqual(['1', '3']);
    expect(
      view.gridElement
        .querySelector('[data-row="3"]')
        ?.getAttribute('aria-selected'),
    ).toBe('true');
    cell(3)?.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
    );
    await flush();
    expect(grid.getState().selection.rowIds).toEqual(['1']);
  });

  it('moves the single tab stop with the arrow keys', () => {
    const view = mountGridView(host(), make(), { label: 'Stock' });
    view.focus();
    const press = (key: string) =>
      document.activeElement?.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true }),
      );
    press('ArrowDown');
    press('ArrowRight');
    expect(view.getActiveCell()).toEqual({ rowId: '1', columnId: 'name' });
    expect(view.gridElement.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
    press('ArrowUp');
    press('ArrowUp');
    expect(document.activeElement?.getAttribute('role')).toBe('columnheader');
  });

  it('edits a cell in place and reports the change', async () => {
    const grid = make();
    const edits: string[] = [];
    const view = mountGridView(host(), grid, {
      label: 'Stock',
      editable: ['name'],
      onEdit: (edit) =>
        edits.push(`${edit.rowId}:${edit.header}:${String(edit.newValue)}`),
    });
    expect(view.startEditing('2', 'name')).toBe(true);
    const input =
      view.gridElement.querySelector<HTMLInputElement>('input.wg-editor');
    expect(input?.getAttribute('aria-label')).toBeTruthy();
    if (!input) return;
    input.value = 'Renamed';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(view.stopEditing()).toBe(true);
    await flush();
    expect(edits).toEqual(['2:Name:Renamed']);
    expect(grid.getRowNode('2')?.data.name).toBe('Renamed');
    expect(view.startEditing('2', 'qty')).toBe(false);
  });

  it('translates its texts and can hide the footer hints', () => {
    const grid = createGrid<Item>({
      rows: [],
      columns: [{ id: 'name', field: 'name' }],
    });
    const view = mountGridView(host(), grid, {
      label: 'Vacío',
      texts: { empty: 'Sin filas', noRows: 'Sin filas' },
      footer: 'range',
    });
    expect(view.element.querySelector('.wg-overlay')?.textContent).toBe(
      'Sin filas',
    );
    expect(
      view.element.querySelector('.wg-foot kbd')?.parentElement,
    ).toHaveProperty('hidden', true);
  });

  it('shows pinned rows and pinned columns', () => {
    const grid = make(20);
    const view = mountGridView(host(), grid, {
      label: 'Stock',
      pinned: () => ({ id: 'left' }),
      pinnedBottomRows: () => [{ id: -1, name: 'Total', qty: 380 }],
    });
    expect(
      view.gridElement.querySelector('.wg-pinned-bottom')?.textContent,
    ).toContain('Total');
    expect(
      view.gridElement
        .querySelector('[role=columnheader]')
        ?.classList.contains('pinned-left'),
    ).toBe(true);
  });

  it('removes its DOM and stops listening on destroy', async () => {
    const grid = make(10);
    const target = host();
    const view = mountGridView(target, grid, { label: 'Stock' });
    view.destroy();
    expect(target.querySelector('[role=grid]')).toBeNull();
    grid.toggleSort('name');
    await flush();
    expect(target.childElementCount).toBe(0);
  });
});
