import { rowNumberOf } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageColumns } from './_demo/page-demo.js';

const source =
  "let mode: 'absolute' | 'display' = 'absolute';\nlet page: { getVisibleRows(): readonly unknown[] } | undefined;\nlet state = () => ({ pageIndex: 0, pageSize: 25 });\nconst { grid, pager, demo, update } = mountPageDemo(target, {\n  paging: { paginationPageSize: 25 },\n  columns: [\n    { id: 'number', header: '#', width: 70, valueGetter: (row) => rowNumberOf(page?.getVisibleRows().indexOf(row) ?? 0, state(), mode) },\n    ...pageColumns,\n  ],\n  view: { pinned: () => ({ number: 'left' }) },\n});\npage = grid;\nstate = () => pager.getState();\nupdate();\ndemo.select('Numbering', [['absolute', 'Absolute'], ['display', 'Per page']], (value) => {\n  mode = value as 'absolute';\n  update();\n});";

export default {
  featureId: 'GRID-A19-F07',
  title: 'Row numbering column',
  description:
    'Adds an optional auto-generated row number column that can be pinned to the left. Numbers can be display-order or absolute across pages, which helps users reference rows in conversation.',
  expectedBehavior:
    'The pinned number column restarts per page or continues across pages.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'rowNumberOf',
      description: 'Absolute or per-page row number.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    let mode: 'absolute' | 'display' = 'absolute';
    let page: { getVisibleRows(): readonly unknown[] } | undefined;
    let state = () => ({ pageIndex: 0, pageSize: 25 });
    const { grid, pager, demo, update } = mountPageDemo(target, {
      paging: { paginationPageSize: 25 },
      columns: [
        {
          id: 'number',
          header: '#',
          width: 70,
          valueGetter: (row) =>
            rowNumberOf(
              page?.getVisibleRows().indexOf(row) ?? 0,
              state(),
              mode,
            ),
        },
        ...pageColumns,
      ],
      view: { pinned: () => ({ number: 'left' }) },
    });
    page = grid;
    state = () => pager.getState();
    update();
    demo.select(
      'Numbering',
      [
        ['absolute', 'Absolute'],
        ['display', 'Per page'],
      ],
      (value) => {
        mode = value as 'absolute';
        update();
      },
    );
  },
} satisfies Example;
