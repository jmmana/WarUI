import { mountGridDemo } from './_demo/index.js';
import {
  gridShowsSummary,
  gridNavigableSummaries,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridShowsSummary, gridNavigableSummaries } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst nodes = [\n  { key: 'root', level: 0, expanded: true },\n  { key: 'c1', level: 1, expanded: false },\n  { key: 'c2', level: 1, expanded: true },\n];\n    const pairs: [string, string][] = [\n      ['root', gridNavigableSummaries(nodes, 'root', false).join(', ')],\n      ['children', gridNavigableSummaries(nodes, 'children', false).join(', ')],\n      ['children + collapsed', gridNavigableSummaries(nodes, 'children', true).join(', ')],\n      ['all + collapsed', gridNavigableSummaries(nodes, 'all', true).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Level-scoped and collapsed-group summaries\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F37',
  title: 'Level-scoped and collapsed-group summaries',
  description:
    'Summary rows are limited to configured levels and can stay visible for collapsed groups.',
  expectedBehavior: 'Collapsed group c1 keeps its summary only when enabled.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridShowsSummary',
      description:
        'Whether a group at this level shows a summary row, including collapsed groups when enabled.',
    },
    {
      kind: 'Function',
      name: 'gridNavigableSummaries',
      description:
        'Keys of summary rows that keyboard navigation must include.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const nodes = [
      { key: 'root', level: 0, expanded: true },
      { key: 'c1', level: 1, expanded: false },
      { key: 'c2', level: 1, expanded: true },
    ];
    const pairs: [string, string][] = [
      ['root', gridNavigableSummaries(nodes, 'root', false).join(', ')],
      ['children', gridNavigableSummaries(nodes, 'children', false).join(', ')],
      [
        'children + collapsed',
        gridNavigableSummaries(nodes, 'children', true).join(', '),
      ],
      [
        'all + collapsed',
        gridNavigableSummaries(nodes, 'all', true).join(', '),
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
      label: 'Level-scoped and collapsed-group summaries',
    });
    void demo;
  },
} satisfies Example;
