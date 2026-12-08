import { createIncrementalRows } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';

const source =
  "const { grid, demo } = mountPageDemo(target, { rows: [] });\nconst count = demo.stat('Loaded', '0');\nconst feed = createIncrementalRows(\n  (cursor) => {\n    const start = Number(cursor ?? 0);\n    return Promise.resolve({ rows: pageRows.slice(start, start + 40), nextCursor: start + 40 >= 200 ? null : String(start + 40), total: 200 });\n  },\n  (state) => {\n    grid.setRows(state.rows);\n    count.set(`${state.rows.length} of ${state.total ?? '?'}`);\n    more.disabled = state.loading || state.done;\n  },\n);\nconst more = demo.button('Load more', () => void feed.loadMore(), { primary: true });\nvoid feed.loadMore();";

export default {
  featureId: 'GRID-A19-F11',
  title: 'Load-more button',
  description:
    "Appends the next batch of rows when the user activates a 'Load more' button at the end of the grid. This avoids surprise loading from scroll position and keeps the user in control of data volume.",
  expectedBehavior:
    'Each press appends 40 rows until all 200 are loaded, then the button is disabled.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createIncrementalRows',
      description: 'Appends batches',
    },
    {
      kind: 'Option',
      name: 'concurrent calls share one request.',
      description: '',
    },
    { kind: 'Method', name: 'loadMore', description: 'Loads the next batch.' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const { grid, demo } = mountPageDemo(target, { rows: [] });
    const count = demo.stat('Loaded', '0');
    const feed = createIncrementalRows(
      (cursor) => {
        const start = Number(cursor ?? 0);
        return Promise.resolve({
          rows: pageRows.slice(start, start + 40),
          nextCursor: start + 40 >= 200 ? null : String(start + 40),
          total: 200,
        });
      },
      (state) => {
        grid.setRows(state.rows);
        count.set(`${state.rows.length} of ${state.total ?? '?'}`);
        more.disabled = state.loading || state.done;
      },
    );
    const more = demo.button('Load more', () => void feed.loadMore(), {
      primary: true,
    });
    void feed.loadMore();
  },
} satisfies Example;
