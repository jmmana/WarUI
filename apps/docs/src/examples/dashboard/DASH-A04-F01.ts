import { dashboardResizeRect } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F01',
  title: 'Basic corner resize',
  description: 'Each widget shows a single bottom-right (south-east) handle that the user drags to change its width and height in grid cells. This is the minimal resize experience and the default when resizing is enabled. Every other resize feature builds on it.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [num('dx', 'dx cells', 1, -3, 6), num('dy', 'dy cells', 1, -1, 6)],
  api: [{ kind: 'Function', name: 'dashboardResizeRect', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardResizeRect({ x: 2, y: 2, w: 3, h: 2 }, 'se', Number(v.dx), Number(v.dy))`,
  render(target, v, doc) {
    const r = dashboardResizeRect({ x: 2, y: 2, w: 3, h: 2 }, 'se', Number(v.dx), Number(v.dy));
    target.append(statusLine(doc, JSON.stringify(r)));
  },
});
