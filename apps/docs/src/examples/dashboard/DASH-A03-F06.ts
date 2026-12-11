import { dashboardPanelDragPolicy } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F06',
  title: 'Per-Panel Drag Lock and Static Panels',
  description: 'P1` `baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [toggle('static', 'static', false), toggle('draggable', 'draggable', true)],
  api: [{ kind: 'Function', name: 'dashboardPanelDragPolicy', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardPanelDragPolicy({ static: Boolean(v.static), draggable: Boolean(v.draggable) })`,
  render(target, v, doc) {
    const r = dashboardPanelDragPolicy({ static: Boolean(v.static), draggable: Boolean(v.draggable) });
    target.append(statusLine(doc, JSON.stringify(r)));
  },
});
