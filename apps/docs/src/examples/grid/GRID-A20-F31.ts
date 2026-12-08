import { exportWorkbook } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `grid.exportData({ format: "xlsx", xlsx: { /* multi-sheet-workbook */ } })`;

export default {
  featureId: 'GRID-A20-F31',
  title: 'Multi-sheet workbook and multi-grid export',
  description:
    'Exports several grids, or subsets of one grid, as one workbook with one named sheet each.',
  expectedBehavior:
    'One file holds a sheet per selected grid; each keeps its own options; invalid or duplicate names are fixed and reported.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'exportWorkbook',
      description: 'Packages several grids into one .xlsx.',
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
    const orders = createPeopleGrid(500);
    const demo = mountGridDemo(target, { grid: orders });
    const returns = createPeopleGrid(40);
    const stock = createPeopleGrid(15);
    const chosen = new Set(['Orders', 'Returns', 'Stock']);
    const result = demo.output(
      'Workbook result',
      'Not exported yet',
      'Workbook',
    );
    const sheets = demo.code('Sheets');
    for (const name of chosen)
      demo.toggle(`Include ${name}`, true, (on) => {
        if (on) chosen.add(name);
        else chosen.delete(name);
      });
    demo.button('Export workbook', () => {
      const all = [
        {
          grid: orders,
          sheetName: 'Orders: 2026',
          options: { xlsx: { asTable: { name: 'Orders' } } },
        },
        { grid: returns, sheetName: 'Returns [Q4]' },
        { grid: stock, sheetName: 'Orders: 2026' },
      ].filter((s, i) => chosen.has(['Orders', 'Returns', 'Stock'][i] ?? ''));
      if (!all.length) {
        result.value = 'Choose at least one grid';
        return;
      }
      const out = exportWorkbook(all as never);
      result.value = `${out.sheets.length} sheets in ${out.fileName}`;
      sheets.textContent = out.sheets
        .map(
          (s) =>
            `${s.name} (${s.rowCount} rows${s.renamed ? `, renamed from "${s.requested}"` : ''})`,
        )
        .join('\n');
    });
  },
} satisfies Example;
