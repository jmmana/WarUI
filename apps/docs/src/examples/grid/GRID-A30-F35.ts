import { mountGridDemo } from './_demo/index.js';
import { generateGridFromDesign } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, generateGridFromDesign } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const design = { title: 'Orders', columns: [{ id: 'id', header: 'Id' }, { id: 'total', header: 'Total', type: 'number' }] };\n    const pairs: [string, string][] = [\n      ['Vanilla first line', generateGridFromDesign(design, 'vanilla').split('\\n')[0] ?? ''],\n      ['React mentions WarGrid', String(generateGridFromDesign(design, 'react').includes('<WarGrid'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Grid designer code generation\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F35',
  title: 'Grid designer code generation',
  description: 'A design document turns into framework source.',
  expectedBehavior: 'The same design yields vanilla and React output.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'generateGridFromDesign',
      description: 'Generates framework source from a design document.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const design = {
      title: 'Orders',
      columns: [
        { id: 'id', header: 'Id' },
        { id: 'total', header: 'Total', type: 'number' },
      ],
    };
    const pairs: [string, string][] = [
      [
        'Vanilla first line',
        generateGridFromDesign(design, 'vanilla').split('\n')[0] ?? '',
      ],
      [
        'React mentions WarGrid',
        String(generateGridFromDesign(design, 'react').includes('<WarGrid')),
      ],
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
      label: 'Grid designer code generation',
    });
    void demo;
  },
} satisfies Example;
