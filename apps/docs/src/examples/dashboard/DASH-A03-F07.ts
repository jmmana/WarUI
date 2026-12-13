import { dashboardTouchAction } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F07',
  title: 'Touch Dragging',
  description: 'P0` `baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [toggle('handle', 'on handle', true)],
  api: [{ kind: 'Function', name: 'dashboardTouchAction', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardTouchAction(Boolean(v.handle), 'touch')`,
  render(target, v, doc) {
    const r = dashboardTouchAction(Boolean(v.handle), 'touch');
    target.append(statusLine(doc, `touch-action: ${r}`));
  },
});
