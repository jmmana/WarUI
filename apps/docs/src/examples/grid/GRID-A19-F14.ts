import { createIncrementalRows } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';

const source =
  "const { grid, demo } = mountPageDemo(target, { rows: [] });\nconst size = 30;\nlet page = 0;\nconst feed = createIncrementalRows((cursor) => {\n  const start = Number(cursor ?? 0);\n  return Promise.resolve({ rows: pageRows.slice(start, start + size), nextCursor: start + size >= 150 ? null : String(start + size) });\n});\nconst where = demo.stat('Page', '1 (total unknown)');\nconst show = () => {\n  grid.setRows(feed.getState().rows.slice(page * size, (page + 1) * size));\n  where.set(`${page + 1} (total unknown)`);\n  previous.disabled = page === 0;\n  next.disabled = feed.getState().done && (page + 1) * size >= feed.getState().rows.length;\n};\nconst previous = demo.button('Previous', () => {\n  page -= 1;\n  show();\n});\nconst next = demo.button('Next', () => {\n  const ready = (page + 2) * size <= feed.getState().rows.length ? Promise.resolve() : feed.loadMore();\n  void ready.then(() => {\n    page += 1;\n    show();\n  });\n});\nvoid feed.loadMore().then(show);";

export default {
  featureId: 'GRID-A19-F14',
  title: 'Cursor-based and unknown-total pagination',
  description:
    'Supports backends that return next/previous cursors instead of offsets, or that cannot cheaply count total rows. The pager adapts by hiding unknown totals and the page jump while keeping next/previous navigation.',
  expectedBehavior:
    'The pager shows only Previous and Next with no total, and Next is disabled at the last cursor.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createIncrementalRows',
      description: 'Cursor based, total optional.',
    },
    { kind: 'Option', name: 'nextCursor', description: 'null ends the data.' },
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
    const size = 30;
    let page = 0;
    const feed = createIncrementalRows((cursor) => {
      const start = Number(cursor ?? 0);
      return Promise.resolve({
        rows: pageRows.slice(start, start + size),
        nextCursor: start + size >= 150 ? null : String(start + size),
      });
    });
    const where = demo.stat('Page', '1 (total unknown)');
    const show = () => {
      grid.setRows(feed.getState().rows.slice(page * size, (page + 1) * size));
      where.set(`${page + 1} (total unknown)`);
      previous.disabled = page === 0;
      next.disabled =
        feed.getState().done &&
        (page + 1) * size >= feed.getState().rows.length;
    };
    const previous = demo.button('Previous', () => {
      page -= 1;
      show();
    });
    const next = demo.button('Next', () => {
      const ready =
        (page + 2) * size <= feed.getState().rows.length
          ? Promise.resolve()
          : feed.loadMore();
      void ready.then(() => {
        page += 1;
        show();
      });
    });
    void feed.loadMore().then(show);
  },
} satisfies Example;
