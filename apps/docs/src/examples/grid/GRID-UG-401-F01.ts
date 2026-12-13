import { mountGridDemo } from './_demo/index.js';
import { resolveGridKitchenSink } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, resolveGridKitchenSink } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const r = resolveGridKitchenSink(['sorting', 'filtering', 'tree', 'rowGrouping'], [['tree', 'rowGrouping']]);\n    const pairs: [string, string][] = [\n      ['Enabled', r.enabled.join(', ')],\n      ['Dropped (conflict)', r.dropped.join(', ')],\n      ['Manifest', r.manifest],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"All-features combined demo\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-UG-401-F01',
  title: 'All-features combined demo',
  description:
    'The kitchen sink enables many features and drops conflicting ones.',
  expectedBehavior: 'Tree data wins over row grouping when both are requested.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'resolveGridKitchenSink',
      description:
        'Kitchen-sink manifest: which features are enabled and which conflict, so the combined demo stays valid.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const r = resolveGridKitchenSink(
      ['sorting', 'filtering', 'tree', 'rowGrouping'],
      [['tree', 'rowGrouping']],
    );
    const pairs: [string, string][] = [
      ['Enabled', r.enabled.join(', ')],
      ['Dropped (conflict)', r.dropped.join(', ')],
      ['Manifest', r.manifest],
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
      label: 'All-features combined demo',
    });
    void demo;
  },
} satisfies Example;
