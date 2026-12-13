import { mountGridDemo } from './_demo/index.js';
import { createGridMeta } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridMeta } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const m = createGridMeta<{ team: string }, { unit: string }>({ grid: { team: 'finance' }, columns: { price: { unit: 'EUR' } } });\n    const pairs: [string, string][] = [\n      ['Grid team', m.getGridMeta()?.team ?? ''],\n      ['Price unit', m.getColumnMeta('price')?.unit ?? ''],\n      ['Unknown column', String(m.getColumnMeta('nope'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Instance-typed metadata\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F61',
  title: 'Instance-typed metadata',
  description:
    'Application metadata attaches to the grid, columns and filters with types.',
  expectedBehavior: 'Each level reads back its own typed values.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridMeta',
      description:
        'Typed application metadata attached to grid, columns and filters, readable with getMeta.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const m = createGridMeta<{ team: string }, { unit: string }>({
      grid: { team: 'finance' },
      columns: { price: { unit: 'EUR' } },
    });
    const pairs: [string, string][] = [
      ['Grid team', m.getGridMeta()?.team ?? ''],
      ['Price unit', m.getColumnMeta('price')?.unit ?? ''],
      ['Unknown column', String(m.getColumnMeta('nope'))],
    ];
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
      label: 'Instance-typed metadata',
    });
    void demo;
  },
} satisfies Example;
