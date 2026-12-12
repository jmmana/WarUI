import { dashboardNesting } from '@warlockcode/warui-core';
import { dashboardExample, num, statusLine } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F18',
  title: 'Hosting Nested WarUI Components',
  description: 'Panels host other components and nesting depth is checked.',
  expectedBehavior: 'Depth is measured and ids must be unique across the tree.',
  controls: [num('depth', 'Depth', 2, 1, 5)],
  api: [
    {
      kind: 'Function',
      name: 'dashboardNesting',
      type: '(defs, maxDepth) => { depth, ok, duplicates }',
      description: 'Checks the definition tree.',
    },
  ],
  code: `dashboardNesting(defs, 3);`,
  render(target, v, doc) {
    let tree: { id: string; children?: unknown[] } = { id: 'leaf' };
    for (let i = 1; i < Number(v.depth); i++)
      tree = { id: `n${i}`, children: [tree] };
    target.append(
      statusLine(doc, JSON.stringify(dashboardNesting([tree as never], 3))),
    );
  },
});
