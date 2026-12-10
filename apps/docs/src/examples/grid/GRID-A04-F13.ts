import { mountGridDemo } from './_demo/index.js';
import {
  describeRemoteGroupingLimits,
  planRemoteGroupSelection,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, describeRemoteGroupingLimits, planRemoteGroupSelection } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: false };\nconst pairs = (): [string, string][] => {\nconst caps = s.t ? { serverAggregates: true, serverExport: true, serverSortByAggregate: true, liveCounts: true } : {};\nconst limits = describeRemoteGroupingLimits(caps);\nconst sel = planRemoteGroupSelection(['Spain'], 500, ['a', 'b', 'c']);\nreturn [\n  ...limits.map((l): [string, string] => [l.code, l.message]),\n  ['Select group Spain (500 rows, 3 loaded)', sel.mode + ', ' + sel.unloaded + ' unloaded'],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Remote grouping limitations explained\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A04-F13',
  title: 'Remote grouping limitations explained',
  description:
    'Describes what changes when grouping runs on the server: server aggregates, stale counts, aggregate sorting, group selection and export of collapsed groups.',
  expectedBehavior:
    'Each missing server capability yields a limitation, and selecting a group produces a server-side descriptor instead of unloaded ids.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'describeRemoteGroupingLimits',
      description: 'Limitations that follow from the server capabilities.',
    },
    {
      kind: 'Function',
      name: 'planRemoteGroupSelection',
      description:
        'How a group selection is expressed when children are unloaded.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: false };
    const pairs = (): [string, string][] => {
      const caps = s.t
        ? {
            serverAggregates: true,
            serverExport: true,
            serverSortByAggregate: true,
            liveCounts: true,
          }
        : {};
      const limits = describeRemoteGroupingLimits(caps);
      const sel = planRemoteGroupSelection(['Spain'], 500, ['a', 'b', 'c']);
      return [
        ...limits.map((l): [string, string] => [l.code, l.message]),
        [
          'Select group Spain (500 rows, 3 loaded)',
          sel.mode + ', ' + sel.unloaded + ' unloaded',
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
      label: 'Remote grouping limitations explained',
    });
    demo.toggle('Server supports aggregates and export', false, (checked) => {
      s.t = checked;
      demo.grid.setRows(rows());
    });
    void demo;
  },
} satisfies Example;
