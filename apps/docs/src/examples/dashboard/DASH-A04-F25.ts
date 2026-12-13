import { dashboardGroupResize } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F25',
  title: 'Group resize of multiple selected widgets',
  description: 'When several widgets are selected, a group bounding box exposes resize handles. Resizing the group scales each member\'s position and size proportionally, then snaps them to cells while respecting each member\'s constraints.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [num('dw', 'delta width', 1, -2, 3)],
  api: [{ kind: 'Function', name: 'dashboardGroupResize', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardGroupResize([{ id: 'a', x: 0, y: 0, w: 2, h: 2 }, { id: 'b', x: 2, y: 0, w: 2, h: 2 }], new Set(['a', 'b']), Number(v.dw), 0)`,
  render(target, v, doc) {
    const r = dashboardGroupResize([{ id: 'a', x: 0, y: 0, w: 2, h: 2 }, { id: 'b', x: 2, y: 0, w: 2, h: 2 }], new Set(['a', 'b']), Number(v.dw), 0);
    target.append(statusLine(doc, r.map((p) => `${p.id}:${p.w}`).join()));
  },
});
