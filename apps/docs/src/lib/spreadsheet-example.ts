import type { WarSpreadsheet, WarWorkbook } from '@warlockcode/warui';
import type { Example } from './examples.js';

/** The same markup for every framework, with its own tag and value binding. */
export function spreadsheetSources(
  value: WarWorkbook,
  attributes = '',
): Example['sources'] {
  const data = `const value = ${JSON.stringify(value)};`;
  return {
    html: `<war-spreadsheet${attributes}></war-spreadsheet>\n<script type="module">\n  ${data}\n  document.querySelector('war-spreadsheet').value = value;\n</script>`,
    react: `${data}\n<WarSpreadsheet value={value}${attributes} />`,
    angular: `<war-spreadsheet-angular [value]="value"${attributes}></war-spreadsheet-angular>`,
    vue: `<WarSpreadsheet :value="value"${attributes} />`,
    blazor: `<WarSpreadsheet Value="value"${attributes} />`,
  };
}

export const orders: WarWorkbook = {
  sheets: [
    {
      name: 'Orders',
      rows: 200,
      frozenRows: 1,
      cells: {
        A1: { v: 'Product', s: { bold: true } },
        B1: { v: 'Units', s: { bold: true } },
        C1: { v: 'Price', s: { bold: true } },
        D1: { v: 'Total', s: { bold: true } },
        A2: 'Paper',
        B2: 12,
        C2: { v: 4.5, s: { format: 'currency' } },
        D2: { f: '=B2*C2', s: { format: 'currency' } },
        A3: 'Ink',
        B3: 3,
        C3: { v: 18, s: { format: 'currency' } },
        D3: { f: '=B3*C3', s: { format: 'currency' } },
        A4: 'Folders',
        B4: 25,
        C4: { v: 1.2, s: { format: 'currency' } },
        D4: { f: '=B4*C4', s: { format: 'currency' } },
        C5: { v: 'Sum', s: { bold: true } },
        D5: { f: '=SUM(D2:D4)', s: { bold: true, format: 'currency' } },
      },
    },
  ],
};

/** Puts a spreadsheet with this value in `target`. */
export async function renderSpreadsheet(
  target: HTMLElement,
  value: WarWorkbook,
  properties: Partial<WarSpreadsheet> = {},
  lang = '',
): Promise<WarSpreadsheet> {
  await import('@warlockcode/warui/components/spreadsheet/war-spreadsheet');
  if (lang.startsWith('es'))
    await import('@warlockcode/warui/components/spreadsheet/locales/es');
  const sheet = target.ownerDocument.createElement('war-spreadsheet');
  if (lang) sheet.lang = lang;
  Object.assign(sheet, properties, { value });
  target.replaceChildren(sheet);
  await sheet.updateComplete;
  return sheet;
}

interface Spec {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly expectedBehavior: string;
  readonly value?: WarWorkbook;
  readonly properties?: Partial<WarSpreadsheet>;
  readonly attributes?: string;
  readonly lang?: string;
}

/** One live example of the spreadsheet. */
export function spreadsheetExample(spec: Spec): Example {
  const value = spec.value ?? orders;
  return {
    featureId: spec.id,
    title: spec.title,
    description: spec.description,
    expectedBehavior: spec.expectedBehavior,
    element: 'war-spreadsheet',
    status: 'stable',
    controls: [],
    sources: spreadsheetSources(value, spec.attributes),
    async render(target) {
      await renderSpreadsheet(target, value, spec.properties, spec.lang);
    },
  };
}
