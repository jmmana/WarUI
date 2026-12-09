import { columnLabel, createGrid, createSheet } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const res = createSheet(matrix, 30);
if (res.ok) {
  res.sheet.coordinates.columnLabels; // A..Z, AA, AB...
  res.sheet.getAddressValue('AA12');  // { ok: true, value }
  res.sheet.coordinates.addressToCell('ZZ1'); // { ok: false, code: 'out-of-bounds' }
}`;

export default {
  featureId: 'GRID-A03-F31',
  title: 'A1 spreadsheet binding',
  description:
    'Lettered columns, numbered rows and address lookup over a plain matrix.',
  expectedBehavior:
    'Column labels progress from Z to AA and row labels start at 1. AA12 resolves to its matrix entry. A smaller sheet reports out-of-bounds.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'sheetCoordinates',
      description: 'Labels and address helpers.',
    },
    { kind: 'Property', name: 'rowCount', description: 'Rows in the sheet.' },
    {
      kind: 'Property',
      name: 'columnCount',
      description: 'Columns in the sheet.',
    },
    {
      kind: 'Method',
      name: 'addressToCell',
      description: 'Resolves "AA12" to indexes or an explicit error.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    let cols = 30;
    type Cell = Record<string, string>;
    const build = (columns: number): Cell[] =>
      Array.from({ length: 20 }, (_, r) =>
        Object.fromEntries(
          Array.from({ length: columns }, (_, c) => [
            columnLabel(c),
            `${columnLabel(c)}${r + 1}`,
          ]),
        ),
      );
    const makeGrid = () =>
      createGrid<Cell>({
        batching: 'sync',
        rows: build(cols),
        columns: Array.from({ length: cols }, (_, c) => ({
          id: columnLabel(c),
          field: columnLabel(c),
          header: columnLabel(c),
          width: 80,
        })),
      });
    const demo = mountGridDemo(target, {
      grid: makeGrid(),
      label: 'Sheet',
      selection: 'none',
      editable: [],
      height: 320,
    });
    const out = demo.output('Address result', '', 'Address lookup');
    const labels = demo.output('Column labels', '', 'Labels');
    const lookup = (address: string) => {
      const res = createSheet(
        build(cols).map((r) => Object.values(r)),
        cols,
      );
      if (!res.ok) return;
      labels.value = `Columns: ${res.sheet.coordinates.columnLabels.slice(24, 28).join(', ')}; first row label: ${res.sheet.coordinates.rowLabel(0)}`;
      const got = res.sheet.getAddressValue(address);
      out.value = got.ok
        ? `${address.toUpperCase()} = ${String(got.value)}`
        : `Error: ${got.message}`;
    };
    const input = demo.input('Cell address', { type: 'text' }, () => undefined);
    input.value = 'AA12';
    const resize = (columns: number) => {
      cols = columns;
      demo.grid.dispose();
      demo.setGrid(makeGrid());
      lookup(input.value);
    };
    demo.button('Go to address', () => lookup(input.value));
    demo.button('Move to AA12', () => {
      input.value = 'AA12';
      lookup('AA12');
    });
    demo.button('Shrink sheet to 10 columns', () => resize(10));
    demo.button('Grow sheet to 30 columns', () => resize(30));
    lookup('AA12');
  },
} satisfies Example;
