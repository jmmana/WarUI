import { mountGridDemo } from './_demo/index.js';
import {
  fillTreeGaps,
  isGeneratedRow,
  rowsForSave,
  rowsForExport,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, fillTreeGaps, isGeneratedRow, rowsForSave, rowsForExport } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = fillTreeGaps([{ path: 'A/B/C', qty: 2 }, { path: 'A/B/D', qty: 3 }], { aggregate: ['qty'] });\nconst pairs: [string, string][] = rows.map((row) => [\n  row.path,\n  (isGeneratedRow(row) ? 'generated' : 'real') + ', qty ' + String(row['qty']),\n]);\npairs.push(['Rows in a save', String(rowsForSave(rows).length)]);\npairs.push(['Rows in an export', String(rowsForExport(rows).length)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Auto-generated parents for tree gaps\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A17-F23',
  title: 'Auto-generated parents for tree gaps',
  description:
    'Missing intermediate path levels become flagged generated parents that can show aggregates and are kept out of saves and exports.',
  expectedBehavior:
    'One generated row per missing level, aggregates from children, and no generated rows in saves or default exports.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'fillTreeGaps',
      description: 'Adds generated parents for path gaps.',
    },
    {
      kind: 'Function',
      name: 'isGeneratedRow',
      description: 'True for generated rows.',
    },
    {
      kind: 'Function',
      name: 'rowsForSave',
      description: 'Rows without generated parents.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = fillTreeGaps(
      [
        { path: 'A/B/C', qty: 2 },
        { path: 'A/B/D', qty: 3 },
      ],
      { aggregate: ['qty'] },
    );
    const pairs: [string, string][] = rows.map((row) => [
      row.path,
      (isGeneratedRow(row) ? 'generated' : 'real') +
        ', qty ' +
        String(row['qty']),
    ]);
    pairs.push(['Rows in a save', String(rowsForSave(rows).length)]);
    pairs.push(['Rows in an export', String(rowsForExport(rows).length)]);
    const tableRows: Row[] = pairs.map(([input, result], i) => ({
      id: String(i + 1),
      input,
      result,
    }));
    const demo = mountGridDemo<Row>(target, {
      data: tableRows,
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Auto-generated parents for tree gaps',
    });
    void demo;
  },
} satisfies Example;
