import { dashboardDropAnimation } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F18',
  title: 'Drop Animation and Reduced Motion',
  description: 'P2` `baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [toggle('reduced', 'prefers reduced motion', false), num('ms', 'duration', 200, 0, 800)],
  api: [{ kind: 'Function', name: 'dashboardDropAnimation', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardDropAnimation(Boolean(v.reduced), Number(v.ms))`,
  render(target, v, doc) {
    const r = dashboardDropAnimation(Boolean(v.reduced), Number(v.ms));
    target.append(statusLine(doc, JSON.stringify(r)));
  },
});
