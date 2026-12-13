import { dashboardNeighbourReaction } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F11',
  title: 'Reflow strategies: push, shrink, swap, block',
  description: 'This feature selects how neighbours respond when a resize collides with them. \'push\' moves them, \'shrink\' reduces neighbours toward their own minimum size, \'swap\' exchanges positions when the overlap passes a threshold, and \'block\' stops the resize at the first collision.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [sel('strategy', 'strategy', ['push', 'shrink', 'swap', 'block'])],
  api: [{ kind: 'Function', name: 'dashboardNeighbourReaction', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardNeighbourReaction(String(v.strategy) as 'push', {}, true)`,
  render(target, v, doc) {
    const r = dashboardNeighbourReaction(String(v.strategy) as 'push', {}, true);
    target.append(statusLine(doc, `reaction: ${r}`));
  },
});
