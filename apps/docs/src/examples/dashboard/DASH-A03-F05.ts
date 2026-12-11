import { dashboardSnapValue } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F05',
  title: 'Snap-to-Grid',
  description: 'P0` `baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [num('value', 'position', 1.3, 0, 10), sel('step', 'step', ['1', '0.5', '0.25'])],
  api: [{ kind: 'Function', name: 'dashboardSnapValue', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardSnapValue(Number(v.value), Number(v.step))`,
  render(target, v, doc) {
    const r = dashboardSnapValue(Number(v.value), Number(v.step));
    target.append(statusLine(doc, `snapped to ${r}`));
  },
});
