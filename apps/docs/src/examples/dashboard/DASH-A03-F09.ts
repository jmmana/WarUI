import { dashboardDragThresholdPassed } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F09',
  title: 'Drag Distance Threshold',
  description: 'P1` `baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [num('dx', 'dx', 3, 0, 30), num('threshold', 'threshold', 4, 0, 30)],
  api: [{ kind: 'Function', name: 'dashboardDragThresholdPassed', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardDragThresholdPassed(Number(v.dx), 0, Number(v.threshold))`,
  render(target, v, doc) {
    const r = dashboardDragThresholdPassed(Number(v.dx), 0, Number(v.threshold));
    target.append(statusLine(doc, r ? 'drag starts' : 'treated as click'));
  },
});
