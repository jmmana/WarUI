import { mountGridDemo } from './_demo/index.js';
import { createLegacyGridOptions } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createLegacyGridOptions } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const warnings: string[] = [];\n    const o = createLegacyGridOptions({ data: [], height: 300 }, { data: 'rowData' }, (w) => warnings.push(w));\n    const pairs: [string, string][] = [\n      ['Options', Object.keys(o).join(', ')],\n      ['Warnings', warnings.join('; ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Previous-major compatibility\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F39',
  title: 'Previous-major compatibility',
  description: 'Legacy options translate and each use raises a compat warning.',
  expectedBehavior: 'Renamed options map and unchanged ones pass through.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createLegacyGridOptions',
      description:
        'Previous-major compatibility layer: translates legacy option names and reports compat warnings.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const warnings: string[] = [];
    const o = createLegacyGridOptions(
      { data: [], height: 300 },
      { data: 'rowData' },
      (w) => warnings.push(w),
    );
    const pairs: [string, string][] = [
      ['Options', Object.keys(o).join(', ')],
      ['Warnings', warnings.join('; ')],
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
      label: 'Previous-major compatibility',
    });
    void demo;
  },
} satisfies Example;
