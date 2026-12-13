import { mountGridDemo } from './_demo/index.js';
import { createHeadlessGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createHeadlessGrid } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst h = createHeadlessGrid(\n  {\n    rows: [{ id: 'a', n: 3 }, { id: 'b', n: 1 }, { id: 'c', n: 2 }],\n    columns: [{ id: 'id', field: 'id' as const }, { id: 'n', field: 'n' as const }],\n    getRowId: (r) => r.id,\n  },\n  [{ id: 'charts', requiresDom: true }],\n);\nlet notifications = 0;\nh.subscribe(() => void (notifications += 1));\nh.dispatch({ type: 'sort', sort: [{ columnId: 'n', direction: 'asc' }] });\nh.dispatch({ type: 'select', rowIds: ['b'] });\nconst pairs: [string, string][] = [\n  ['Row order', h.getRowModel().visible.map((r) => r.id).join(', ')],\n  ['Visible columns', h.getVisibleColumns().join(', ')],\n  ['Snapshot', JSON.stringify(h.snapshot())],\n  ['Subscription calls', String(notifications)],\n  ['DOM-only plugins', h.incompatiblePlugins.join(', ')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Headless mode without DOM\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A26-F17',
  title: 'Headless mode without DOM',
  description:
    'The grid core runs without a DOM: it exposes the row model, visible columns, actions, subscriptions and a serializable snapshot.',
  expectedBehavior:
    'Sorting and selection work without rendering, the snapshot is plain data and DOM-only plugins are reported.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createHeadlessGrid',
      description:
        'Creates a DOM-free grid with dispatch, subscribe and snapshot.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const h = createHeadlessGrid(
      {
        rows: [
          { id: 'a', n: 3 },
          { id: 'b', n: 1 },
          { id: 'c', n: 2 },
        ],
        columns: [
          { id: 'id', field: 'id' as const },
          { id: 'n', field: 'n' as const },
        ],
        getRowId: (r) => r.id,
      },
      [{ id: 'charts', requiresDom: true }],
    );
    let notifications = 0;
    h.subscribe(() => void (notifications += 1));
    h.dispatch({ type: 'sort', sort: [{ columnId: 'n', direction: 'asc' }] });
    h.dispatch({ type: 'select', rowIds: ['b'] });
    const pairs: [string, string][] = [
      [
        'Row order',
        h
          .getRowModel()
          .visible.map((r) => r.id)
          .join(', '),
      ],
      ['Visible columns', h.getVisibleColumns().join(', ')],
      ['Snapshot', JSON.stringify(h.snapshot())],
      ['Subscription calls', String(notifications)],
      ['DOM-only plugins', h.incompatiblePlugins.join(', ')],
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
      label: 'Headless mode without DOM',
    });
    void demo;
  },
} satisfies Example;
