import { dashboardResizeRect } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, num, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F02',
  title: 'Handles on all edges and corners',
  description: 'Widgets can expose up to eight handles: n, s, e, w, ne, nw, se and sw. Edge handles resize on one axis only. North and west handles also move the widget\'s x/y origin so the opposite edge stays fixed.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [sel('handle', 'handle', ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']), num('dx', 'dx', 1, -3, 3), num('dy', 'dy', 1, -3, 3)],
  api: [{ kind: 'Function', name: 'dashboardResizeRect', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardResizeRect({ x: 2, y: 2, w: 3, h: 2 }, String(v.handle) as 'n', Number(v.dx), Number(v.dy))`,
  render(target, v, doc) {
    const r = dashboardResizeRect({ x: 2, y: 2, w: 3, h: 2 }, String(v.handle) as 'n', Number(v.dx), Number(v.dy));
    target.append(statusLine(doc, JSON.stringify(r)));
  },
});
