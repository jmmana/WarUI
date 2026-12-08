// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

type Row = { id: number; name: string; qty: number };
defineWarGrid();
afterEach(() => document.body.replaceChildren());

const mount = (props: Partial<WarGridElement<Row>> = {}) => {
  const element = document.createElement('war-grid') as WarGridElement<Row>;
  element.columns = [
    { id: 'name', field: 'name', header: 'Name', editable: true },
    { id: 'qty', field: 'qty', header: 'Qty', editable: true },
  ];
  element.rowData = [
    { id: 1, name: 'Ada', qty: 2 },
    { id: 2, name: 'Bo', qty: 4 },
  ];
  element.selectionMode = 'multiple';
  element.gridOptions = { getRowId: (row) => row.id };
  Object.assign(element, props);
  document.body.append(element);
  return element;
};
const edit = (element: WarGridElement<Row>, text: string, column = 'qty') => {
  expect(element.startEditing('1', column)).toBe(true);
  const input = element.querySelector<HTMLInputElement>(
    '[role=gridcell] input',
  )!;
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  element.stopEditing();
};
const qty = (element: WarGridElement<Row>) =>
  element.api!.getRowNode('1')?.data;
const tick = () => new Promise((resolve) => setTimeout(resolve, 5));

describe('validation', () => {
  it('restores a refused edit and lists the message', async () => {
    const element = mount({
      validation: {
        rules: { qty: [{ rule: 'min', value: 1 }] },
        summary: true,
      },
    });
    edit(element, '0');
    await tick();
    expect(qty(element)?.qty).toBe(2);
    expect(element.validationApi!.getIssues()).toHaveLength(1);
    expect(element.querySelector('.wg-issues li')).not.toBeNull();
    expect(element.querySelector('.is-invalid')).not.toBeNull();
    edit(element, '5');
    await tick();
    expect(element.validationApi!.getIssues()).toEqual([]);
  });

  it('applies the save policy and maps server errors', async () => {
    const element = mount({
      validation: {
        warnings: { name: [() => 'Short name'] },
        gridValidators: [
          (rows) =>
            rows
              .filter(({ row }) => row.qty > 3)
              .map(({ id }) => ({
                rowId: id,
                columnId: 'qty',
                message: 'Big',
              })),
        ],
      },
    });
    const send = vi.fn();
    const blocked = await element.validationApi!.save(send);
    expect(blocked.saved).toBe(false);
    expect(send).not.toHaveBeenCalled();
    element.validation = {};
    const refused = await element.validationApi!.save(() => ({
      errors: [{ rowId: '2', columnId: 'name', message: 'Taken' }],
    }));
    expect(refused.saved).toBe(false);
    expect(refused.issues[0]?.message).toBe('Taken');
  });
});

describe('toolbar, status bar and menus', () => {
  it('searches and chooses columns from the toolbar', () => {
    const element = mount({ toolbar: { search: true, columns: true } });
    const box = element.querySelector<HTMLInputElement>('.wg-toolbar input')!;
    box.value = 'bo';
    box.dispatchEvent(new Event('input'));
    expect(element.api!.getVisibleRows()).toHaveLength(1);
  });

  it('counts rows and sums the selection', async () => {
    const element = mount({ statusBar: true });
    element.api!.setSelection(['1', '2']);
    element.api!.flush();
    await tick();
    const text = element.querySelector('.wg-status')!.textContent;
    expect(text).toContain('Rows: 2');
    expect(text).toContain('Selected: 2');
    expect(text).toContain('Qty: sum 6');
  });

  it('opens the header and cell menus', () => {
    const element = mount({
      headerMenu: true,
      contextMenu: (_cell, defaults) => [
        ...defaults,
        { id: 'x', label: 'Mine' },
      ],
    });
    element
      .querySelector('[role=columnheader]')!
      .dispatchEvent(new MouseEvent('contextmenu', { bubbles: true }));
    const items = () =>
      [...document.querySelectorAll('[role=menu] button')].map(
        (item) => item.textContent,
      );
    expect(items().join()).toContain('Hide column');
    element
      .querySelector('[role=gridcell]')!
      .dispatchEvent(new MouseEvent('contextmenu', { bubbles: true }));
    expect(items().join()).toContain('Mine');
  });
});

describe('element limits', () => {
  it('never writes a refused value', () => {
    const element = mount({
      validation: { rules: { qty: [{ rule: 'min', value: 1 }] } },
    });
    const seen: number[] = [];
    element.api!.subscribe(
      (state) => state.rows,
      (rows) => seen.push((rows[0] as Row).qty),
    );
    const edits = vi.fn();
    element.addEventListener('war-cell-edit', edits);
    edit(element, '0');
    expect(seen).toEqual([]);
    expect(edits).not.toHaveBeenCalled();
    expect(element.validationApi!.getIssues()[0]?.message).toBe(
      'Qty must be at least 1',
    );
  });

  it('holds an async check until it passes', async () => {
    const element = mount({
      validation: {
        validators: {
          qty: [
            (value) =>
              Promise.resolve(Number(value) > 9 ? 'Too many' : undefined),
          ],
        },
      },
    });
    edit(element, '20');
    expect(qty(element)?.qty).toBe(2);
    await tick();
    expect(qty(element)?.qty).toBe(2);
    edit(element, '7');
    await tick();
    expect(qty(element)?.qty).toBe(7);
  });

  it('translates to Spanish and accepts overrides', () => {
    const element = mount({
      locale: 'es-CO',
      localeText: { columns: 'Campos' },
      toolbar: { search: true, columns: true },
      statusBar: true,
      validation: { rules: { qty: [{ rule: 'min', value: 1 }] } },
    });
    expect(element.textContent).toContain('Campos');
    expect(element.textContent).toContain('Filas: 2');
    expect(
      element.querySelector('.wg-toolbar input')!.getAttribute('aria-label'),
    ).toBe('Buscar en todas las columnas');
    edit(element, '0');
    expect(element.validationApi!.getIssues()[0]?.message).toBe(
      'Qty debe ser como mínimo 1',
    );
  });

  it('hides a column without rebuilding the grid', () => {
    const element = mount({ headerMenu: true });
    const grid = element.api!;
    grid.setColumnWidth('qty', 222);
    grid.setSelection(['2']);
    element.filterModel = { name: 'o' };
    element
      .querySelector('[role=columnheader]')!
      .dispatchEvent(new MouseEvent('contextmenu', { bubbles: true }));
    document.querySelector<HTMLElement>('[data-item=hide]')!.click();
    expect(element.api).toBe(grid);
    expect(grid.getColumns()[0]?.hidden).toBe(true);
    expect(grid.getColumns()[1]?.width).toBe(222);
    expect(grid.getState().selection.rowIds).toEqual(['2']);
    expect(grid.getVisibleRows()).toHaveLength(1);
  });
});
