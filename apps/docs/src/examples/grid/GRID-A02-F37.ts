import { mountGridDemo } from './_demo/index.js';
import {
  gridFlattenExpanded,
  GridTanStackBridge,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridFlattenExpanded, GridTanStackBridge } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const b = new GridTanStackBridge([{ id: 'root', children: Array.from({ length: 5000 }, (_, i) => ({ id: 'row-' + i })) }]);\n    b.toggle('root');\n    b.headerClick('name');\n    const visible = b.rendered(30000, 30, 600, 5);\n    const pairs: [string, string][] = [\n      ['Rows in model', String(b.rows().length)],\n      ['Rendered rows', String(visible.length)],\n      ['First rendered', visible[0]?.id ?? ''],\n      ['Intents', b.intents.map((i) => i.type).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"TanStack-controlled virtual grid\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F37',
  title: 'TanStack-controlled virtual grid',
  description:
    'The grid emits intents; TanStack owns expansion and sort; only visible rows render.',
  expectedBehavior: '5001 rows in the model, about 30 rendered.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridFlattenExpanded',
      description:
        'Flattens the TanStack row model: exactly the descendants of expanded nodes appear.',
    },
    {
      kind: 'Function',
      name: 'GridTanStackBridge',
      description:
        'Bridge: the grid emits intents, TanStack owns state; only viewport rows plus overscan render.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const b = new GridTanStackBridge([
      {
        id: 'root',
        children: Array.from({ length: 5000 }, (_, i) => ({ id: 'row-' + i })),
      },
    ]);
    b.toggle('root');
    b.headerClick('name');
    const visible = b.rendered(30000, 30, 600, 5);
    const pairs: [string, string][] = [
      ['Rows in model', String(b.rows().length)],
      ['Rendered rows', String(visible.length)],
      ['First rendered', visible[0]?.id ?? ''],
      ['Intents', b.intents.map((i) => i.type).join(', ')],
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
      label: 'TanStack-controlled virtual grid',
    });
    void demo;
  },
} satisfies Example;
