import { dashboardAutoScrollSpeed } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F19',
  title: 'Auto-Scroll Near Edges',
  description: 'P1` `baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [num('y', 'pointer y', 20, 0, 500)],
  api: [{ kind: 'Function', name: 'dashboardAutoScrollSpeed', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardAutoScrollSpeed(Number(v.y), 0, 500)`,
  render(target, v, doc) {
    const r = dashboardAutoScrollSpeed(Number(v.y), 0, 500);
    target.append(statusLine(doc, `scroll ${r} px per frame`));
  },
});
