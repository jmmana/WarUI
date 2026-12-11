import { dashboardResizeDeltaToCells } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, num, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F26',
  title: 'RTL, scaled and scrolled container correctness',
  description: 'Resizing must be correct in right-to-left layouts, inside CSS-transformed (scaled) containers, and in scrolled or nested scroll containers. Auto-scroll engages when a handle is dragged near the edge of the viewport.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [num('scale', 'scale', 0.5, 0.25, 2), toggle('rtl', 'rtl', false)],
  api: [{ kind: 'Function', name: 'dashboardResizeDeltaToCells', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardResizeDeltaToCells({ x: 100, y: 0 }, { width: 50, height: 50 }, { scale: Number(v.scale), rtl: Boolean(v.rtl) })`,
  render(target, v, doc) {
    const r = dashboardResizeDeltaToCells({ x: 100, y: 0 }, { width: 50, height: 50 }, { scale: Number(v.scale), rtl: Boolean(v.rtl) });
    target.append(statusLine(doc, JSON.stringify(r)));
  },
});
