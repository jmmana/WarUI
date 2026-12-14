import { mountGridDemo } from './_demo/index.js';
import {
  createTableObject,
  tableStyleCatalog,
  resolveStructuredReference,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createTableObject, tableStyleCatalog, resolveStructuredReference } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst t = createTableObject({ name: 'Sales', columns: ['Region', 'Amount'], rows: [{ Region: 'EU', Amount: 120 }, { Region: 'US', Amount: 80 }], totalRow: true, bandedRows: true, firstRow: 1, style: 'light-2' });\nconst grew = t.growWith(3, { Region: 'APAC', Amount: 50 });\nreturn [\n  ['Style', t.style],\n  ['Row added right below', grew ? 'absorbed, table has ' + t.rows().length + ' rows' : 'not absorbed'],\n  ['Row added two below', t.growWith(9, { Region: 'X', Amount: 1 }) ? 'absorbed' : 'not absorbed'],\n  ['Sales[Amount]', String(resolveStructuredReference('Sales[Amount]', [t]))],\n  ['Total row', String(t.total('Amount'))],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Excel-style table objects with styles\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F45',
  title: 'Excel-style table objects with styles',
  description:
    'A cell range becomes a named table with header row, optional total row, banding, a style from a built-in catalog, growth below and structured references.',
  expectedBehavior:
    'Rows added right below the table are absorbed, banding follows the row index, and Sales[Amount] resolves to that column.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createTableObject',
      description: 'Named table over rows of objects.',
    },
    {
      kind: 'Constant',
      name: 'tableStyleCatalog',
      description: 'Light, medium and dark table styles.',
    },
    {
      kind: 'Function',
      name: 'resolveStructuredReference',
      description: 'Resolve Name[Column] to values.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const t = createTableObject({
        name: 'Sales',
        columns: ['Region', 'Amount'],
        rows: [
          { Region: 'EU', Amount: 120 },
          { Region: 'US', Amount: 80 },
        ],
        totalRow: true,
        bandedRows: true,
        firstRow: 1,
        style: 'light-2',
      });
      const grew = t.growWith(3, { Region: 'APAC', Amount: 50 });
      return [
        ['Style', t.style],
        [
          'Row added right below',
          grew
            ? 'absorbed, table has ' + t.rows().length + ' rows'
            : 'not absorbed',
        ],
        [
          'Row added two below',
          t.growWith(9, { Region: 'X', Amount: 1 })
            ? 'absorbed'
            : 'not absorbed',
        ],
        [
          'Sales[Amount]',
          String(resolveStructuredReference('Sales[Amount]', [t])),
        ],
        ['Total row', String(t.total('Amount'))],
      ];
    };
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Excel-style table objects with styles',
    });
    void demo;
  },
} satisfies Example;
