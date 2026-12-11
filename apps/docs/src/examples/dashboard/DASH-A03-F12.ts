import { dashboardDragKeyAction } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F12',
  title: 'Escape-to-Cancel and Revert',
  description: 'P0` `baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [sel('key', 'key', ['Escape', 'Enter', 'ArrowLeft'])],
  api: [{ kind: 'Function', name: 'dashboardDragKeyAction', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardDragKeyAction(String(v.key), true)`,
  render(target, v, doc) {
    const r = dashboardDragKeyAction(String(v.key), true);
    target.append(statusLine(doc, `action: ${r}`));
  },
});
