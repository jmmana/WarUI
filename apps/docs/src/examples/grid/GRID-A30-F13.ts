import { mountGridDemo } from './_demo/index.js';
import { auditGridModuleTestMap } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, auditGridModuleTestMap } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const r = auditGridModuleTestMap([\n      { module: 'sorting', tests: ['sorting.test.ts'], coverage: 92 },\n      { module: 'pinning', tests: [] },\n      { module: 'export', tests: ['export.spec.ts'], coverage: 61 },\n    ]);\n    const pairs: [string, string][] = [\n      ['Untested', r.untested.join(', ')],\n      ['Misnamed', r.misnamed.join(', ')],\n      ['Below 80%', r.belowThreshold.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Test map and coverage thresholds\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F13',
  title: 'Test map and coverage thresholds',
  description:
    'Each module maps to its tests, naming convention and coverage floor.',
  expectedBehavior: 'Missing, misnamed and low coverage modules are listed.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'auditGridModuleTestMap',
      description:
        'Finds modules that lack tests, follow the naming convention or fall below the coverage threshold.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const r = auditGridModuleTestMap([
      { module: 'sorting', tests: ['sorting.test.ts'], coverage: 92 },
      { module: 'pinning', tests: [] },
      { module: 'export', tests: ['export.spec.ts'], coverage: 61 },
    ]);
    const pairs: [string, string][] = [
      ['Untested', r.untested.join(', ')],
      ['Misnamed', r.misnamed.join(', ')],
      ['Below 80%', r.belowThreshold.join(', ')],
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
      label: 'Test map and coverage thresholds',
    });
    void demo;
  },
} satisfies Example;
