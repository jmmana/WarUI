import { afterEach, describe, expect, it } from 'vitest';
import { es } from '@warlockcode/warui-core/i18n/messages/spreadsheet';
import { readZip } from '@warlockcode/warui-core/grid/zip-read';
import { zipStore } from '@warlockcode/warui-core/grid/zip-store';
import { registerMessages } from '../../base/messages.js';
import {
  book,
  mount,
  $,
  cell,
  press,
  type,
} from './__fixtures__/spreadsheet-page.js';
import type { WarSpreadsheetImportWarningDetail } from './war-spreadsheet.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('war-spreadsheet tools and files', () => {
  it('applies validation, conditional formats, filters and shows comments', async () => {
    const element = await mount();
    const value = book();
    element.value = {
      sheets: [
        {
          ...value.sheets[0]!,
          validations: [
            { range: 'B2:B3', type: 'integer', max: 10, message: 'Up to 10' },
          ],
          conditionalFormats: [
            {
              range: 'B2:B3',
              when: 'greater',
              value: 3,
              style: { bold: true },
            },
          ],
          filter: { range: 'A1:B3', columns: { A: ['apple'] } },
        },
      ],
    };
    await element.updateComplete;
    await element.updateComplete;
    expect(
      element.shadowRoot!.querySelector('[data-row-header="1"]'),
    ).toBeNull();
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
    expect($(element, '[role=toolbar]').getAttribute('aria-label')).toBe(
      'Herramientas de la hoja',
    );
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
    $(element, '.panel form').dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await element.updateComplete;
    expect($<HTMLInputElement>(element, '.name-box')).toHaveProperty(
      'value',
      'A3',
    );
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
    document.body.innerHTML =
      '<form><war-spreadsheet name="book"></war-spreadsheet></form>';
    const element = document.body.querySelector('war-spreadsheet')!;
    element.value = book();
    await element.updateComplete;
    element.value = null;
    expect(element.value.sheets).toHaveLength(1);
  });
});

describe('war-spreadsheet import warning', () => {
  const file = async () => {
    const source = await mount();
    const blob = (await source.exportXlsx())!;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const parts = Object.fromEntries(
      [...readZip(bytes).values()].map((e) => [e.name, e.read()]),
    );
    const macros = zipStore({ ...parts, 'xl/vbaProject.bin': 'x' });
    return new File([macros], 'book.xlsx');
  };

  it('lists what would be lost and lets the application keep the sheet', async () => {
    const data = await file();
    const element = await mount();
    const seen: string[] = [];
    let keep = true;
    element.addEventListener('war-import-warning', (e) => {
      const { detail } = e as CustomEvent<WarSpreadsheetImportWarningDetail>;
      seen.push(...detail.unsupported.map((u) => u.feature));
      if (keep) e.preventDefault();
    });
    element.setCell('B2', 50);
    expect(await element.importFile(data)).toBe(false);
    expect(element.getCell('B2')?.value).toBe(50);
    keep = false;
    expect(await element.importFile(data)).toBe(true);
    expect(element.getCell('B2')?.value).toBe(2);
    expect(seen).toEqual(['macros', 'macros']);
  });
});
