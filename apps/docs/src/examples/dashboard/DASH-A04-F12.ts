import { dashboardNeighbourReaction } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F12',
  title: 'Static and locked neighbours',
  description: 'Widgets marked static cannot be pushed, shrunk or swapped by another widget\'s resize. The resizing widget routes around them or is blocked by them. This keeps fixed elements such as headers anchored.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [toggle('static', 'neighbour static', true)],
  api: [{ kind: 'Function', name: 'dashboardNeighbourReaction', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardNeighbourReaction('push', { static: Boolean(v.static) }, true)`,
  render(target, v, doc) {
    const r = dashboardNeighbourReaction('push', { static: Boolean(v.static) }, true);
    target.append(statusLine(doc, `reaction: ${r}`));
  },
});
