import { createIncrementalRows } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';

const source =
  "const { grid, demo } = mountPageDemo(target, { rows: [] });\nconst count = demo.stat('Loaded', '0');\nconst feed = createIncrementalRows(\n  async (cursor) => {\n    const start = Number(cursor ?? 0);\n    await new Promise((resolve) => setTimeout(resolve, 200));\n    return { rows: pageRows.slice(start, start + 40), nextCursor: start + 40 >= pageRows.length ? null : String(start + 40) };\n  },\n  (state) => {\n    grid.setRows(state.rows);\n    count.set(String(state.rows.length));\n  },\n);\nconst scroller = demo.view.gridElement;\nscroller.addEventListener('scroll', () => void feed.onScroll(scroller, 120));\nvoid feed.loadMore();";

export default {
  featureId: 'GRID-A19-F12',
  title: 'Infinite scroll',
  description:
    'Automatically fetches the next batch when the user scrolls within a threshold of the end. It is suited to exploratory browsing of long datasets where page boundaries add friction.',
  expectedBehavior:
    'Scrolling near the end appends the next batch automatically.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Event',
      name: 'onScroll',
      description: 'Loads the next batch near the end.',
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
    const { grid, demo } = mountPageDemo(target, { rows: [] });
    const count = demo.stat('Loaded', '0');
    const feed = createIncrementalRows(
      async (cursor) => {
        const start = Number(cursor ?? 0);
        await new Promise((resolve) => setTimeout(resolve, 200));
        return {
          rows: pageRows.slice(start, start + 40),
          nextCursor: start + 40 >= pageRows.length ? null : String(start + 40),
        };
      },
      (state) => {
        grid.setRows(state.rows);
        count.set(String(state.rows.length));
      },
    );
    const scroller = demo.view.gridElement;
    scroller.addEventListener(
      'scroll',
      () => void feed.onScroll(scroller, 120),
    );
    void feed.loadMore();
  },
} satisfies Example;
