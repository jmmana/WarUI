import { dashboardContentCache } from '@warlockcode/warui-core';
import { dashboardExample, sel, statusLine } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F20',
  title: 'Content Preservation (Keep-Alive vs Destroy)',
  description: 'Hidden panels keep or drop their content.',
  expectedBehavior:
    'keep-alive retains content when hidden; destroy removes it.',
  controls: [sel('mode', 'Mode', ['keep-alive', 'destroy'])],
  api: [
    {
      kind: 'Function',
      name: 'dashboardContentCache',
      type: '(mode) => { set, hide, get, size }',
      description: 'Content cache.',
    },
  ],
  code: `const cache = dashboardContentCache('keep-alive');`,
  render(target, v, doc) {
    const c = dashboardContentCache(
      v.mode === 'destroy' ? 'destroy' : 'keep-alive',
    );
    c.set('a', 'state');
    c.hide('a');
    target.append(statusLine(doc, `after hide: ${c.get('a') ?? 'discarded'}`));
  },
});
