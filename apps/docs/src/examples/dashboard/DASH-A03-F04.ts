import { dashboardPlaceholderRect } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle, miniGeometry } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F04',
  title: 'Placeholder Preview',
  description: 'P0` `baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [num('x', 'col', 2, 0, 10), num('y', 'row', 1, 0, 5)],
  api: [{ kind: 'Function', name: 'dashboardPlaceholderRect', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardPlaceholderRect(miniGeometry(), { x: Number(v.x), y: Number(v.y), w: 3, h: 2 })`,
  render(target, v, doc) {
    const r = dashboardPlaceholderRect(miniGeometry(), { x: Number(v.x), y: Number(v.y), w: 3, h: 2 });
    target.append(statusLine(doc, `placeholder ${JSON.stringify(r)}`));
  },
});
