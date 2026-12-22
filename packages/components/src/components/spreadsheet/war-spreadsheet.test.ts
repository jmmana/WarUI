import { afterEach, describe, expect, it } from 'vitest';
import { es } from '@warlockcode/warui-core/i18n/messages/spreadsheet';
import { registerMessages } from '../../base/messages.js';
import './full.js';
import type {
  WarSpreadsheet,
  WarSpreadsheetChangeDetail,
  WarSpreadsheetSelectionDetail,
  WarWorkbook,
} from './war-spreadsheet.js';

const book = (): WarWorkbook => ({
  sheets: [
    {
      name: 'Sales',
      cells: {
        A1: 'Item',
        B1: 'Amount',
        A2: 'pear',
        B2: 2,
        A3: 'apple',
        B3: 5,
        B4: '=SUM(B2:B3)',
        C1: { v: 'locked', locked: true },
        D1: { v: '<img src=x onerror=alert(1)>', note: 'check this' },
      },
    },
    { name: 'Summary', cells: { A1: '=Sales!B4*2' } },
  ],
});

afterEach(() => {
  document.body.innerHTML = '';
});

async function mount(props: Partial<WarSpreadsheet> = {}, attributes = '') {
  document.body.innerHTML = `<war-spreadsheet ${attributes}></war-spreadsheet>`;
  const element = document.body.querySelector('war-spreadsheet')!;
  Object.assign(element, { value: book(), ...props });
  await element.updateComplete;
  return element;
}
const $ = <T extends HTMLElement = HTMLElement>(
  element: WarSpreadsheet,
  selector: string,
) => element.shadowRoot!.querySelector<T>(selector)!;
const grid = (element: WarSpreadsheet) => $(element, '[role=grid]');
const cell = (element: WarSpreadsheet, row: number, column: number) =>
  $(element, `#c-${row}-${column}`);
const press = async (
  element: WarSpreadsheet,
  key: string,
  init: KeyboardEventInit = {},
  target: HTMLElement = grid(element),
) => {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  await element.updateComplete;
  return event;
};
const type = async (element: WarSpreadsheet, text: string) => {
  const editor = $<HTMLTextAreaElement>(element, '.editor');
  editor.value = text;
  editor.dispatchEvent(new Event('input'));
  await press(element, 'Enter', {}, editor);
};
const changes = (element: WarSpreadsheet) => {
  const seen: WarSpreadsheetChangeDetail[] = [];
  element.addEventListener('war-change', (e) =>
    seen.push((e as CustomEvent<WarSpreadsheetChangeDetail>).detail),
  );
  return seen;
};
const clipboard = (element: WarSpreadsheet, name: string, data = {}) => {
  const store: Record<string, string> = { ...data };
  const event = new Event(name, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', {
    value: {
      setData: (kind: string, text: string) => (store[kind] = text),
      getData: (kind: string) => store[kind] ?? '',
    },
  });
  grid(element).dispatchEvent(event);
  return store;
};

describe('war-spreadsheet', () => {
  it('draws a grid with headers, computed values and text that is never HTML', async () => {
    const element = await mount();
    expect(grid(element).getAttribute('aria-rowcount')).toBe('101');
    expect(grid(element).getAttribute('aria-colcount')).toBe('27');
    expect($(element, '[role=columnheader][data-column-header="1"]').textContent).toContain('B');
    expect(cell(element, 3, 1).textContent).toBe('7');
    expect(cell(element, 0, 3).textContent).toContain('<img');
    expect(element.shadowRoot!.querySelector('img')).toBeNull();
    expect(element.shadowRoot!.querySelectorAll('[role=gridcell]').length).toBeLessThan(800);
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
      element.value = (e as CustomEvent<WarSpreadsheetChangeDetail>).detail.value;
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
    expect(element.getCell('E4')).toMatchObject({ formula: '=SUM(E2:E3)', value: 7 });
  });

  it('pastes a foreign table as values and runs nothing', async () => {
    const element = await mount();
    element.select('A6');
    await element.updateComplete;
    clipboard(element, 'paste', {
      'text/html': '<table><tr><td><img src=x onerror="window.hacked=1">=1+1</td><td>4</td></tr></table>',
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
    expect(element.shadowRoot!.querySelector('[data-row-header="1"]')).toBeNull();
    await element.runCommand('showAll');
    await element.updateComplete;
    expect($(element, '[data-row-header="1"]')).not.toBeNull();
  });

  it('adds, renames, moves and removes sheets from the tabs', async () => {
    const element = await mount();
    const names = () =>
      [...element.shadowRoot!.querySelectorAll('[role=tab]')].map((t) => t.textContent);
    await element.addSheet();
    await element.renameSheet('Sales', 'Ventas 2026');
    await element.updateComplete;
    expect(names()).toEqual(['Ventas 2026', 'Summary', 'Sheet 3']);
    expect(element.getCell('A1', 'Summary')?.formula).toBe("='Ventas 2026'!B4*2");
    await press(element, 'ArrowLeft', { ctrlKey: true }, $(element, '[role=tab][aria-selected=true]'));
    await element.updateComplete;
    expect(names()).toEqual(['Ventas 2026', 'Sheet 3', 'Summary']);
    await element.removeSheet('Sheet 3');
    await element.updateComplete;
    expect(names()).toHaveLength(2);
  });

  it('applies validation, conditional formats, filters and shows comments', async () => {
    const element = await mount();
    const value = book();
    element.value = {
      sheets: [
        {
          ...value.sheets[0]!,
          validations: [{ range: 'B2:B3', type: 'integer', max: 10, message: 'Up to 10' }],
          conditionalFormats: [{ range: 'B2:B3', when: 'greater', value: 3, style: { bold: true } }],
          filter: { range: 'A1:B3', columns: { A: ['apple'] } },
        },
      ],
    };
    await element.updateComplete;
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('[data-row-header="1"]')).toBeNull();
    expect(cell(element, 2, 1).style.fontWeight).toBe('700');
    element.select('B3');
    await element.updateComplete;
    await press(element, 'Enter');
    await type(element, '99');
    expect($(element, '.editor').getAttribute('aria-invalid')).toBe('true');
    expect($(element, '.status').textContent).toContain('Up to 10');
    await press(element, 'Escape', {}, $(element, '.editor'));
    element.value = book();
    element.select('D1');
    await element.updateComplete;
    expect($(element, '[part=comment] slot').textContent).toBe('check this');
  });

  it('finds, formats and follows the locale', async () => {
    registerMessages('spreadsheet', 'es', es);
    const element = await mount({}, 'lang="es-CO"');
    expect($(element, '[role=toolbar]').getAttribute('aria-label')).toBe('Herramientas de la hoja');
    element.setCell('B2', '1.234,5');
    element.setCell('B3', '=SUMA(1;2)');
    element.setCell('E1', '=ROUND(2,345;2)');
    expect(element.getCell('B2')?.value).toBe(1234.5);
    expect(element.getCell('B3')?.value).toBe('#NAME?');
    expect(element.getCell('E1')?.text).toBe('2,35');
    await press(element, 'f', { ctrlKey: true });
    await element.updateComplete;
    const query = $<HTMLInputElement>(element, '.panel input[type=text]');
    query.value = 'appl';
    query.dispatchEvent(new Event('input'));
    $(element, '.panel form').dispatchEvent(new Event('submit', { cancelable: true }));
    await element.updateComplete;
    expect($(element, '.name-box') as HTMLInputElement).toHaveProperty('value', 'A3');
    $<HTMLButtonElement>(element, '[data-command=bold]').click();
    await element.updateComplete;
    expect(cell(element, 2, 0).style.fontWeight).toBe('700');
  });

  it('exports CSV and XLSX and imports them again within limits', async () => {
    const element = await mount();
    const csv = (await element.exportCsv())!;
    expect(await csv.text()).toContain('apple,5');
    const xlsx = (await element.exportXlsx())!;
    const file = new File([xlsx], 'copy.xlsx');
    element.setCell('B2', 50);
    expect(await element.importFile(file)).toBe(true);
    expect(element.getCell('B4')?.value).toBe(7);
    element.maxFileBytes = 10;
    expect(await element.importFile(file)).toBe(false);
  });

  it('submits its value with a form', async () => {
    document.body.innerHTML = '<form><war-spreadsheet name="book"></war-spreadsheet></form>';
    const element = document.body.querySelector('war-spreadsheet')!;
    element.value = book();
    await element.updateComplete;
    element.value = null;
    expect(element.value.sheets).toHaveLength(1);
  });
});
