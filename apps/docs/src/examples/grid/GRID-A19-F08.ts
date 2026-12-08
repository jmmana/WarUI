import { createRowHeights } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';

const source =
  "let tall = true;\nconst heights = createRowHeights<(typeof pageRows)[number]>({\n  getRowId: (row) => row.id,\n  rowHeight: 34,\n  getRowHeight: (row) => (tall && row.amount > 600 ? 60 : undefined),\n});\nconst { demo } = mountPageDemo(target, { view: { rowHeight: (row) => heights.getRowHeight(row) } });\ndemo.toggle('Tall rows above 600', true, (on) => {\n  tall = on;\n  demo.refresh();\n});";

export default {
  featureId: 'GRID-A19-F08',
  title: 'Fixed and per-row row heights',
  description:
    'Supports a global fixed row height and a per-row callback that returns a height for each row. Density settings and content-dependent rows can then coexist without breaking virtualization.',
  expectedBehavior:
    'Rows with large amounts are taller; scrolling stays aligned.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createRowHeights',
      description: 'Fixed height plus a per-row callback.',
    },
    {
      kind: 'Option',
      name: 'rowHeight',
      description: 'View option that receives each row.',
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
    let tall = true;
    const heights = createRowHeights<(typeof pageRows)[number]>({
      getRowId: (row) => row.id,
      rowHeight: 34,
      getRowHeight: (row) => (tall && row.amount > 600 ? 60 : undefined),
    });
    const { demo } = mountPageDemo(target, {
      view: { rowHeight: (row) => heights.getRowHeight(row) },
    });
    demo.toggle('Tall rows above 600', true, (on) => {
      tall = on;
      demo.refresh();
    });
  },
} satisfies Example;
