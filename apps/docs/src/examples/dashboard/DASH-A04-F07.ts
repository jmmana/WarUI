import { dashboardResizeSnap } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, num, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F07',
  title: 'Snap behaviour: on release vs continuous vs free',
  description: 'This feature controls when snapping to cells happens. \'continuous\' snaps the widget at every step during the drag, \'release\' moves freely and animates to the snapped size on drop, and \'free\' (pixel mode) stores fractional sizes for freeform dashboards.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [sel('mode', 'mode', ['release', 'continuous', 'free']), sel('phase', 'phase', ['during', 'release']), num('cells', 'cells', 2.4, 1, 8)],
  api: [{ kind: 'Function', name: 'dashboardResizeSnap', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardResizeSnap(Number(v.cells), String(v.mode) as 'free', String(v.phase) as 'during')`,
  render(target, v, doc) {
    const r = dashboardResizeSnap(Number(v.cells), String(v.mode) as 'free', String(v.phase) as 'during');
    target.append(statusLine(doc, `size ${r}`));
  },
});
