import { afterEach, describe, expect, it } from 'vitest';
import {
  mount,
  $,
  grid,
  cell,
  press,
  type,
  changes,
  clipboard,
} from './__fixtures__/spreadsheet-page.js';
import type {
  WarSpreadsheetChangeDetail,
  WarSpreadsheetSelectionDetail,
} from './war-spreadsheet.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('war-spreadsheet', () => {
  it('draws a grid with headers, computed values and text that is never HTML', async () => {
    const element = await mount();
    expect(grid(element).getAttribute('aria-rowcount')).toBe('101');
    expect(grid(element).getAttribute('aria-colcount')).toBe('27');
    expect(
      $(element, '[role=columnheader][data-column-header="1"]').textContent,
    ).toContain('B');
    expect(cell(element, 3, 1).textContent).toBe('7');
    expect(cell(element, 0, 3).textContent).toContain('<img');
    expect(element.shadowRoot!.querySelector('img')).toBeNull();
    expect(
      element.shadowRoot!.querySelectorAll('[role=gridcell]').length,
    ).toBeLessThan(800);
  });

  it('edits from the keyboard, recalculates across sheets and undoes', async () => {
    const element = await mount();
    const seen = changes(element);
    await press(element, 'ArrowDown');
    await press(element, 'ArrowRight');
    await press(element, '1');
    await type(element, '10');
    expect(element.getCell('B4')?.value).toBe(15);
    expect(element.getCell('A1', 'Summary')?.value).toBe(30);
    expect(seen[0]!.changes).toMatchObject([
      { sheet: 'Sales', cell: 'B2', previous: { v: 2 }, value: { v: 10 } },
    ]);
    expect(grid(element).getAttribute('aria-activedescendant')).toBe('c-2-1');
    await press(element, 'z', { ctrlKey: true });
    expect(element.getCell('B4')?.value).toBe(7);
    await press(element, 'y', { ctrlKey: true });
    expect(element.getCell('B4')?.value).toBe(15);
  });

  it('puts a canceled change back', async () => {
    const element = await mount();
    element.addEventListener('war-change', (e) => e.preventDefault());
    expect(element.setCell('B2', 100)).toBe(false);
    expect(element.getCell('B4')?.value).toBe(7);
    expect(element.undo()).toBe(false);
  });

  it('keeps the history when the changed value is handed back', async () => {
    const element = await mount();
    element.addEventListener('war-change', (e) => {
      element.value = (
        e as CustomEvent<WarSpreadsheetChangeDetail>
      ).detail.value;
    });
    element.setCell('B2', 3);
    expect(element.undo()).toBe(true);
    expect(element.getCell('B2')?.value).toBe(2);
  });

  it('refuses edits of locked, protected and read-only cells', async () => {
    const element = await mount();
    element.select('C1');
    await element.updateComplete;
    await press(element, 'Delete');
    await press(element, 'x');
    expect(element.shadowRoot!.querySelector('.editor')).toBeNull();
    expect(element.getCell('C1')?.value).toBe('locked');
    element.readonly = true;
    await element.updateComplete;
    element.select('B2');
    await press(element, 'Delete');
    expect(element.getCell('B2')?.value).toBe(2);
    expect(await element.addSheet()).toBe(false);
  });

  it('selects ranges, copies TSV and HTML and pastes with formulas moved', async () => {
    const element = await mount();
    const selected: WarSpreadsheetSelectionDetail[] = [];
    element.addEventListener('war-selection-change', (e) =>
      selected.push((e as CustomEvent<WarSpreadsheetSelectionDetail>).detail),
    );
    element.select('B2:B4');
    await element.updateComplete;
    expect(selected.at(-1)?.range).toBe('B2:B4');
    expect($(element, '.status').textContent).toContain('14');
    const data = clipboard(element, 'copy');
    expect(data['text/plain']).toBe('2\n5\n7');
    expect(data['text/html']).toContain('<td>5</td>');
    element.select('E2');
    await element.updateComplete;
    clipboard(element, 'paste', data);
    expect(element.getCell('E4')).toMatchObject({
      formula: '=SUM(E2:E3)',
      value: 7,
    });
  });

  it('pastes a foreign table as values and runs nothing', async () => {
    const element = await mount();
    element.select('A6');
    await element.updateComplete;
    clipboard(element, 'paste', {
      'text/html':
        '<table><tr><td><img src=x onerror="window.hacked=1">=1+1</td><td>4</td></tr></table>',
      'text/plain': '=1+1\t4',
    });
    expect(element.getCell('A6')).toMatchObject({ value: '=1+1' });
    expect(element.getCell('B6')?.value).toBe(4);
    expect((window as { hacked?: number }).hacked).toBeUndefined();
  });

  it('inserts, deletes, hides and sorts rows', async () => {
    const element = await mount();
    element.select('A3');
    await element.runCommand('insertRow');
    expect(element.getCell('B5')?.formula).toBe('=SUM(B2:B4)');
    await element.runCommand('deleteRows');
    element.select('B2:B3');
    element.select('A2');
    await element.runCommand('sortAscending');
    expect(element.getCell('A2')?.value).toBe('apple');
    await element.runCommand('hideRows');
    await element.updateComplete;
    expect(
      element.shadowRoot!.querySelector('[data-row-header="1"]'),
    ).toBeNull();
    await element.runCommand('showAll');
    await element.updateComplete;
    expect($(element, '[data-row-header="1"]')).not.toBeNull();
  });

  it('adds, renames, moves and removes sheets from the tabs', async () => {
    const element = await mount();
    const names = () =>
      [...element.shadowRoot!.querySelectorAll('[role=tab]')].map(
        (t) => t.textContent,
      );
    await element.addSheet();
    await element.renameSheet('Sales', 'Ventas 2026');
    await element.updateComplete;
    expect(names()).toEqual(['Ventas 2026', 'Summary', 'Sheet 3']);
    expect(element.getCell('A1', 'Summary')?.formula).toBe(
      "='Ventas 2026'!B4*2",
    );
    await press(
      element,
      'ArrowLeft',
      { ctrlKey: true },
      $(element, '[role=tab][aria-selected=true]'),
    );
    await element.updateComplete;
    expect(names()).toEqual(['Ventas 2026', 'Sheet 3', 'Summary']);
    await element.removeSheet('Sheet 3');
    await element.updateComplete;
    expect(names()).toHaveLength(2);
  });
});
