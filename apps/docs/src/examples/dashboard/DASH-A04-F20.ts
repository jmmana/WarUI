import { dashboardSnapToEdges } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F20',
  title: 'Snap to neighbour edges with alignment guides',
  description: 'In free (pixel) or fine-grid mode, edges being resized snap to nearby edges of other widgets within a pixel threshold. Visual guide lines show the alignment. This brings design-tool precision to freeform dashboards.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [num('value', 'edge', 5.4, 0, 12)],
  api: [{ kind: 'Function', name: 'dashboardSnapToEdges', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardSnapToEdges(Number(v.value), [5, 9])`,
  render(target, v, doc) {
    const r = dashboardSnapToEdges(Number(v.value), [5, 9]);
    target.append(statusLine(doc, JSON.stringify(r)));
  },
});
