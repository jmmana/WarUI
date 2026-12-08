import { filterGroupedRows } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo, filterRows } from './_demo/filter-demo.js';

const source =
  "let minTotal = 0;\nlet maxPrice = 500;\nlet report = (_: string) => {};\nconst { demo, redraw } = mountFilterDemo(target, {}, {\n  getRows: () => {\n    const groups = filterGroupedRows(filterRows, {\n      groupBy: (r) => r.category,\n      test: (r) => r.price <= maxPrice,\n      aggregate: (list) => list.reduce((sum, r) => sum + r.price, 0),\n      testAggregate: (total) => total >= minTotal,\n    });\n    report(groups.map((g) => `${g.key}: ${g.rows.length} rows, ${g.total}`).join('; ') || 'no groups');\n    return groups.flatMap((g) => g.rows);\n  },\n});\nconst totals = demo.output('Group totals', '');\nreport = (text) => (totals.textContent = text);\ndemo.input('Max price', { type: 'number', value: '500' }, (text) => {\n  maxPrice = Number(text);\n  redraw();\n});\ndemo.input('Min group total', { type: 'number', value: '0' }, (text) => {\n  minTotal = Number(text);\n  redraw();\n});\nredraw();";

export default {
  featureId: 'GRID-A10-F26',
  title: 'Filtering grouped data and aggregates',
  description:
    "Defines how filters interact with row grouping. Leaf rows are filtered first, then groups are rebuilt; empty groups are hidden; aggregates and counts reflect only filtered rows. Optionally, filters can target group-level aggregate values (a 'having'-style filter).",
  expectedBehavior:
    'Leaf filtering changes group totals, empty groups disappear and the total threshold hides small groups.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'filterGroupedRows',
      description:
        'Filters leaves, rebuilds groups, then filters by aggregate.',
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
    let minTotal = 0;
    let maxPrice = 500;
    let report = (_: string) => {};
    const { demo, redraw } = mountFilterDemo(
      target,
      {},
      {
        getRows: () => {
          const groups = filterGroupedRows(filterRows, {
            groupBy: (r) => r.category,
            test: (r) => r.price <= maxPrice,
            aggregate: (list) => list.reduce((sum, r) => sum + r.price, 0),
            testAggregate: (total) => total >= minTotal,
          });
          report(
            groups
              .map((g) => `${g.key}: ${g.rows.length} rows, ${g.total}`)
              .join('; ') || 'no groups',
          );
          return groups.flatMap((g) => g.rows);
        },
      },
    );
    const totals = demo.output('Group totals', '');
    report = (text) => (totals.textContent = text);
    demo.input('Max price', { type: 'number', value: '500' }, (text) => {
      maxPrice = Number(text);
      redraw();
    });
    demo.input('Min group total', { type: 'number', value: '0' }, (text) => {
      minTotal = Number(text);
      redraw();
    });
    redraw();
  },
} satisfies Example;
