import { dashboardCompactVertical } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F10',
  title: 'Neighbour reflow: push and vertical compaction',
  description: 'When a widget grows into occupied cells, the colliding neighbours are pushed down. After the resize, gaps can be compacted upward. This is the default dashboard behaviour and keeps widgets from overlapping.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [num('y', 'panel row', 5, 0, 9)],
  api: [{ kind: 'Function', name: 'dashboardCompactVertical', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardCompactVertical([{ id: 'a', x: 0, y: 0, w: 4, h: 2 }, { id: 'b', x: 0, y: Number(v.y), w: 4, h: 2 }])`,
  render(target, v, doc) {
    const r = dashboardCompactVertical([{ id: 'a', x: 0, y: 0, w: 4, h: 2 }, { id: 'b', x: 0, y: Number(v.y), w: 4, h: 2 }]);
    target.append(statusLine(doc, r.map((p) => `${p.id}@${p.y}`).join()));
  },
});
