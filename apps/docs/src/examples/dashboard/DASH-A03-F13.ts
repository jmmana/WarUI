import { dashboardDragPreview } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F13',
  title: 'Drag Preview Modes: In-Place, Ghost and Clone',
  description: 'P1` `baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [sel('mode', 'mode', ['in-place', 'ghost', 'clone'])],
  api: [{ kind: 'Function', name: 'dashboardDragPreview', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardDragPreview(String(v.mode) as 'in-place' | 'ghost' | 'clone')`,
  render(target, v, doc) {
    const r = dashboardDragPreview(String(v.mode) as 'in-place' | 'ghost' | 'clone');
    target.append(statusLine(doc, JSON.stringify(r)));
  },
});
