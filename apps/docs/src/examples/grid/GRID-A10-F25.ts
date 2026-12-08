import { filterTreeRows } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo, filterRows } from './_demo/filter-demo.js';

const source =
  "const nodes = filterRows.slice(0, 40).map((row) => ({ ...row, product: row.id <= 5 ? `Folder ${row.id}` : `${row.product || 'item'} ${row.id}` }));\nlet children = false;\nlet query = '';\nconst { demo, redraw } = mountFilterDemo(target, {}, {\n  getRows: () =>\n    filterTreeRows(nodes, {\n      getId: (r) => r.id,\n      getParentId: (r) => (r.id <= 5 ? null : (r.id % 5) + 1),\n      includeChildren: children,\n      test: (r) => r.product.toLowerCase().includes(query),\n    }),\n}, nodes);\ndemo.input('Search tree', { type: 'search' }, (text) => {\n  query = text.toLowerCase();\n  redraw();\n});\ndemo.toggle('Include children', false, (on) => {\n  children = on;\n  redraw();\n});";

export default {
  featureId: 'GRID-A10-F25',
  title: 'Filtering tree data',
  description:
    'Defines filtering for hierarchical rows. Ancestors of matching rows are kept so that the context is visible, matching parents can optionally show all their descendants, and auto-expand reveals matches. This avoids orphaned results and invisible hits.',
  expectedBehavior: 'Searching a file keeps its folder visible.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'filterTreeRows',
      description: 'Keeps matches and their ancestors.',
    },
    {
      kind: 'Option',
      name: 'includeChildren',
      description: 'Also keeps descendants.',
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
    const nodes = filterRows.slice(0, 40).map((row) => ({
      ...row,
      product:
        row.id <= 5 ? `Folder ${row.id}` : `${row.product || 'item'} ${row.id}`,
    }));
    let children = false;
    let query = '';
    const { demo, redraw } = mountFilterDemo(
      target,
      {},
      {
        getRows: () =>
          filterTreeRows(nodes, {
            getId: (r) => r.id,
            getParentId: (r) => (r.id <= 5 ? null : (r.id % 5) + 1),
            includeChildren: children,
            test: (r) => r.product.toLowerCase().includes(query),
          }),
      },
      nodes,
    );
    demo.input('Search tree', { type: 'search' }, (text) => {
      query = text.toLowerCase();
      redraw();
    });
    demo.toggle('Include children', false, (on) => {
      children = on;
      redraw();
    });
  },
} satisfies Example;
