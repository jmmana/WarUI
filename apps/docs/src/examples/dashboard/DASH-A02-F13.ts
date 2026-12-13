import { dashboardLazyGate } from '@warlockcode/warui-core';
import { dashboardExample, num, statusLine } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F13',
  title: 'Lazy Content on First Visibility',
  description: 'Content loads once, the first time the panel is visible.',
  expectedBehavior:
    'Repeated visibility signals reuse the first load; the counter stays at one.',
  controls: [num('shows', 'Visibility signals', 3, 1, 9)],
  api: [
    {
      kind: 'Function',
      name: 'dashboardLazyGate',
      type: '(load) => { visible(), loaded }',
      description: 'Runs the loader once.',
    },
  ],
  code: `const gate = dashboardLazyGate(load); await gate.visible();`,
  async render(target, v, doc) {
    let calls = 0;
    const gate = dashboardLazyGate(() => Promise.resolve(++calls));
    await Promise.all(
      Array.from({ length: Number(v.shows) }, () => gate.visible()),
    );
    target.append(statusLine(doc, `loader calls: ${calls}`));
  },
});
