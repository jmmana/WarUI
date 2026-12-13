import { mountGridDemo } from './_demo/index.js';
import { checkGridEnvironment } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, checkGridEnvironment } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const matrix = { browsers: { chrome: 110, firefox: 110 }, unsupported: ['ie'], node: 20 };\n    const pairs: [string, string][] = [\n      ['Chrome 120', checkGridEnvironment(matrix, { browser: 'chrome', version: 120 }).status],\n      ['Chrome 120, Node 18', checkGridEnvironment(matrix, { browser: 'chrome', version: 120, node: 18 }).status],\n      ['IE 11', checkGridEnvironment(matrix, { browser: 'ie', version: 11 }).reasons.join('; ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Prerequisites environment check\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-UG-100-F01',
  title: 'Prerequisites environment check',
  description:
    "The visitor's browser and Node versions are compared with the support matrix.",
  expectedBehavior: 'Supported, partial and unsupported outcomes explain why.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'checkGridEnvironment',
      description:
        'Compares a detected environment against the support matrix.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const matrix = {
      browsers: { chrome: 110, firefox: 110 },
      unsupported: ['ie'],
      node: 20,
    };
    const pairs: [string, string][] = [
      [
        'Chrome 120',
        checkGridEnvironment(matrix, { browser: 'chrome', version: 120 })
          .status,
      ],
      [
        'Chrome 120, Node 18',
        checkGridEnvironment(matrix, {
          browser: 'chrome',
          version: 120,
          node: 18,
        }).status,
      ],
      [
        'IE 11',
        checkGridEnvironment(matrix, {
          browser: 'ie',
          version: 11,
        }).reasons.join('; '),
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
      label: 'Prerequisites environment check',
    });
    void demo;
  },
} satisfies Example;
