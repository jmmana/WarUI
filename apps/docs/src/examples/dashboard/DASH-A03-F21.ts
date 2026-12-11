import { dashboardAnnounceDrag } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F21',
  title: 'Screen-Reader Drag Announcements',
  description: 'P0` `baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [sel('kind', 'event', ['start', 'move', 'collision', 'invalid', 'drop', 'cancel'])],
  api: [{ kind: 'Function', name: 'dashboardAnnounceDrag', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardAnnounceDrag(String(v.kind) as 'start', { title: 'Sales', row: 1, col: 3, other: 'Costs' })`,
  render(target, v, doc) {
    const r = dashboardAnnounceDrag(String(v.kind) as 'start', { title: 'Sales', row: 1, col: 3, other: 'Costs' });
    target.append(statusLine(doc, String(r)));
  },
});
