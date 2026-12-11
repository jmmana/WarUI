import { dashboardNesting } from '@warlockcode/warui-core';
import { dashboardExample, num, statusLine } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F26',
  title: 'Nested Dashboard Layouts',
  description: 'A panel can contain a child dashboard with its own grid.',
  expectedBehavior:
    'Children are validated recursively; depth above the limit is reported.',
  controls: [num('maxDepth', 'Max depth', 2, 1, 5)],
  api: [
    {
      kind: 'Function',
      name: 'dashboardNesting',
      type: '(defs, maxDepth)',
      description: 'Depth and duplicate check.',
    },
  ],
  code: `dashboardNesting([{ id: 'outer', children: [{ id: 'inner' }] }], 2);`,
  render(target, v, doc) {
    const tree = [
      { id: 'outer', children: [{ id: 'mid', children: [{ id: 'inner' }] }] },
    ];
    target.append(
      statusLine(
        doc,
        JSON.stringify(dashboardNesting(tree, Number(v.maxDepth))),
      ),
    );
  },
});
