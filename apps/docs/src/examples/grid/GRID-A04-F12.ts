import { mountGridDemo } from './_demo/index.js';
import { createServerGrouping } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createServerGrouping } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst g = createServerGrouping<{ name: string }>(['country']);\ng.setGroups([], [{ key: 'Spain', count: 3 }, { key: 'France', count: 2 }]);\nconst request = g.expand(['Spain']);\nconst before = g.visibleRows().map((r) => r.kind).join(', ');\ng.setRows(['Spain'], 0, [{ name: 'Ada' }, { name: 'Bob' }, { name: 'Cy' }]);\nreturn [\n  ['Top level from the server', 'Spain (3), France (2)'],\n  ['Request on expand', JSON.stringify({ groupKeys: request?.groupKeys, start: request?.start, end: request?.end })],\n  ['Rows before the children arrive', before],\n  ['Rows after', g.visibleRows().map((r) => (r.kind === 'row' ? r.row.name : r.kind === 'group' ? r.key : '...')).join(', ')],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Server-side grouping with lazy group expansion\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A04-F12',
  title: 'Server-side grouping with lazy group expansion',
  description:
    'The server returns group rows with child counts. Each group loads its children into its own sub-cache when expanded, and group keys form the request path.',
  expectedBehavior:
    'Expanding a group asks the server for that path only, and unloaded children show as placeholders.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createServerGrouping',
      description: 'Group tree with lazily loaded child caches.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const g = createServerGrouping<{ name: string }>(['country']);
      g.setGroups(
        [],
        [
          { key: 'Spain', count: 3 },
          { key: 'France', count: 2 },
        ],
      );
      const request = g.expand(['Spain']);
      const before = g
        .visibleRows()
        .map((r) => r.kind)
        .join(', ');
      g.setRows(['Spain'], 0, [
        { name: 'Ada' },
        { name: 'Bob' },
        { name: 'Cy' },
      ]);
      return [
        ['Top level from the server', 'Spain (3), France (2)'],
        [
          'Request on expand',
          JSON.stringify({
            groupKeys: request?.groupKeys,
            start: request?.start,
            end: request?.end,
          }),
        ],
        ['Rows before the children arrive', before],
        [
          'Rows after',
          g
            .visibleRows()
            .map((r) =>
              r.kind === 'row'
                ? r.row.name
                : r.kind === 'group'
                  ? r.key
                  : '...',
            )
            .join(', '),
        ],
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
      label: 'Server-side grouping with lazy group expansion',
    });
    void demo;
  },
} satisfies Example;
