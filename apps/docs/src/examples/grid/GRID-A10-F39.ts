import { mountGridDemo } from './_demo/index.js';
import { matchGridCollection } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, matchGridCollection } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const tags = ['urgent', 'eu'];\n    const pairs: [string, string][] = [\n      ['containsAny urgent, vip', String(matchGridCollection(tags, 'containsAny', ['urgent', 'vip']))],\n      ['containsAll urgent, vip', String(matchGridCollection(tags, 'containsAll', ['urgent', 'vip']))],\n      ['containsNone vip', String(matchGridCollection(tags, 'containsNone', ['vip']))],\n      ['Missing cell isEmpty', String(matchGridCollection(undefined, 'isEmpty'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Collection membership filters\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F39',
  title: 'Collection membership filters',
  description: 'Array cells filter by any, all or none of the chosen members.',
  expectedBehavior:
    'Any, all and none give different results for the same tags.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'matchGridCollection',
      description:
        'Membership filters for collection cells (arrays); emptyPolicy decides how an empty collection matches containsNone.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const tags = ['urgent', 'eu'];
    const pairs: [string, string][] = [
      [
        'containsAny urgent, vip',
        String(matchGridCollection(tags, 'containsAny', ['urgent', 'vip'])),
      ],
      [
        'containsAll urgent, vip',
        String(matchGridCollection(tags, 'containsAll', ['urgent', 'vip'])),
      ],
      [
        'containsNone vip',
        String(matchGridCollection(tags, 'containsNone', ['vip'])),
      ],
      [
        'Missing cell isEmpty',
        String(matchGridCollection(undefined, 'isEmpty')),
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
      label: 'Collection membership filters',
    });
    void demo;
  },
} satisfies Example;
