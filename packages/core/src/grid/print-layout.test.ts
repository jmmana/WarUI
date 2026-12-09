// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { buildPrintModel, printCss } from './print-layout.js';

const rowsOf = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ id: i + 1, name: `P${i + 1}` }));
const make = (n = 500) =>
  createGrid({
    batching: 'sync',
    rows: rowsOf(n),
    getRowId: ({ id }) => id,
    columns: [
      { id: 'id', field: 'id', header: 'Id' },
      { id: 'name', field: 'name', header: 'Name' },
      { id: 'sel', field: 'id', utility: 'selection' },
    ],
  });

function setup(opts: { fire?: boolean } = {}) {
  const prints: number[] = [];
  const w = window;
  const spy = vi.fn(() => {
    prints.push(document.querySelectorAll('.wg-print-root tbody tr').length);
    if (opts.fire !== false) w.dispatchEvent(new Event('afterprint'));
  });
  w.print = spy;
  return { prints, spy, w };
}

describe('print layout', () => {
  it('renders all scoped rows, not the viewport, with thead and caption', async () => {
    const grid = make();
    const { prints, w } = setup();
    const before = vi.fn();
    const after = vi.fn();
    grid.on('beforePrint', before);
    grid.on('afterPrint', after);
    const result = await grid.print({ title: 'Pick list', window: w });
    expect(prints).toEqual([500]);
    expect(result).toMatchObject({ rowCount: 500, printed: true });
    expect(before).toHaveBeenCalledOnce();
    expect(after).toHaveBeenCalledWith(expect.objectContaining({ printed: true }));
    grid.dispose();
  });

  it('uses a table header group and caption', () => {
    const grid = make(3);
    const model = buildPrintModel(grid, grid.getVisibleRows(), { title: 'T' });
    expect(model.headerRows).toEqual([['Id', 'Name']]);
    expect(model.rows).toHaveLength(3);
    expect(printCss()).toContain('display: table-header-group');
  });

  it('avoidRowBreaks adds break-inside and gridlines toggle', () => {
    expect(printCss({ avoidRowBreaks: true })).toContain('break-inside: avoid');
    expect(printCss()).not.toContain('break-inside');
    expect(printCss({ showGridLines: false })).toContain('border: none');
  });

  it('hides interactive chrome and forces a light palette in print CSS', () => {
    const css = printCss();
    expect(css).toContain('body > *:not([data-grid-print-host]) { display: none !important; }');
    expect(css).toContain('color-scheme: light');
  });

  it('removes the print DOM and restores scroll after afterPrint, also if afterprint never fires', async () => {
    const grid = make(20);
    const { w } = setup({ fire: false });
    const holder = document.createElement('div');
    document.body.append(holder);
    const before = grid.getViewport();
    const promise = grid.print({ window: w, afterPrintTimeoutMs: 5 });
    await promise;
    expect(document.querySelector('.wg-print-root')).toBeNull();
    expect(grid.getViewport()).toEqual(before);
    holder.remove();
  });

  it('confirms above the threshold and cancels when declined', async () => {
    const grid = make(10);
    const { prints, w } = setup();
    const confirm = vi.fn(() => false);
    const before = vi.fn();
    grid.on('beforePrint', before);
    const result = await grid.print({ window: w, largeRowThreshold: 5, confirm });
    expect(confirm).toHaveBeenCalledWith('Print 10 rows?', 10);
    expect(result.cancelled).toBe(true);
    expect(prints).toEqual([]);
    expect(before).not.toHaveBeenCalled();
    await grid.print({ window: w, largeRowThreshold: 5, confirm: () => true });
    expect(prints).toEqual([10]);
  });

  it('scope filtered/selected maps to the export rows', async () => {
    const grid = make(10);
    const { prints, w } = setup();
    grid.selectRows(['3']);
    await grid.print({ window: w, scope: 'selected' });
    expect(prints).toEqual([1]);
  });

  it('preview: modal dialog, Escape closes and focus returns to opener', async () => {
    const grid = make(5);
    const { w } = setup();
    const button = document.createElement('button');
    document.body.append(button);
    button.focus();
    const promise = grid.print({ window: w, preview: true });
    const dialog = document.querySelector('dialog[data-grid-print-preview]') as HTMLDialogElement;
    expect(dialog.querySelectorAll('tbody tr')).toHaveLength(5);
    expect(dialog.querySelectorAll('button')).toHaveLength(2);
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    const result = await promise;
    expect(result.printed).toBe(false);
    expect(document.querySelector('dialog')).toBeNull();
    expect(document.activeElement).toBe(button);
    button.remove();
  });

  it('preview Print button prints from the dialog', async () => {
    const grid = make(4);
    const { prints, w } = setup();
    const promise = grid.print({ window: w, preview: true });
    const dialog = document.querySelector('dialog') as HTMLDialogElement;
    (dialog.querySelectorAll('button')[0] as HTMLButtonElement).click();
    (dialog.querySelectorAll('button')[1] as HTMLButtonElement).click();
    const result = await promise;
    expect(prints).toEqual([4]);
    expect(result.printed).toBe(true);
  });
});
