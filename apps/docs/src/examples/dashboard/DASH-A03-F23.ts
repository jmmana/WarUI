import { dashboardCorrectScale } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F23',
  title: 'Dragging in Scaled or Transformed Containers',
  description: 'P2` `beyond-baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [num('scale', 'scale', 0.5, 0.25, 2), num('dx', 'dx px', 100, 0, 400)],
  api: [{ kind: 'Function', name: 'dashboardCorrectScale', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardCorrectScale(Number(v.dx), 0, Number(v.scale))`,
  render(target, v, doc) {
    const r = dashboardCorrectScale(Number(v.dx), 0, Number(v.scale));
    target.append(statusLine(doc, `corrected dx ${r.dx}`));
  },
});
