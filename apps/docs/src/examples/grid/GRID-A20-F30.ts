import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { exportXlsx, excerpt } from './_xlsx/index.js';

const source = `grid.exportData({ format: "xlsx", xlsx: { /* native-excel-table */ } })`;

export default {
  featureId: 'GRID-A20-F30',
  title: 'Export as a native Excel table',
  description:
    'Writes the grid as a real Excel table object with a name, style, banding and optional totals row.',
  expectedBehavior:
    'The exported sheet holds one table over the exported range; the table name is valid; a totals row uses SUBTOTAL formulas.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Field',
      name: 'xlsx.asTable',
      description:
        'true or { name, style, bandedRows, bandedColumns, totalsRow }.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, { grid });
    const state = {
      name: 'People',
      style: 'TableStyleMedium2',
      bandedRows: true,
      bandedColumns: false,
      totalsRow: false,
    };
    const result = demo.output(
      'Table result',
      'Not exported yet',
      'Excel table',
    );
    const code = demo.code('Table XML');
    demo.select(
      'Style',
      [
        ['TableStyleMedium2', 'Medium 2'],
        ['TableStyleLight1', 'Light 1'],
        ['TableStyleDark1', 'Dark 1'],
      ],
      (v) => {
        state.style = v;
      },
      state.style,
    );
    demo.toggle('Banded rows', true, (on) => {
      state.bandedRows = on;
    });
    demo.toggle('Banded columns', false, (on) => {
      state.bandedColumns = on;
    });
    demo.toggle('Totals row', false, (on) => {
      state.totalsRow = on;
    });
    demo.button('Export table', () => {
      const file = exportXlsx(grid, { xlsx: { asTable: { ...state } } });
      const table = file.text('xl/tables/table1.xml');
      const ref = /ref="([^"]+)"/u.exec(table)?.[1] ?? '?';
      const totals = file
        .text('xl/worksheets/sheet1.xml')
        .includes('SUBTOTAL(109');
      result.value = `Table ${state.name} covers ${ref}; totals formulas: ${totals ? 'yes' : 'no'}`;
      code.textContent = excerpt(table, 'table', 700);
    });
  },
} satisfies Example;
