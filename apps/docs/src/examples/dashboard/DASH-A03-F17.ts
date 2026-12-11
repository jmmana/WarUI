import { dashboardValidateDrop } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F17',
  title: 'Drop Validation and Rejected-Drop Feedback',
  description: 'P1` `beyond-baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [num('row', 'target row', 1, 0, 5)],
  api: [{ kind: 'Function', name: 'dashboardValidateDrop', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardValidateDrop((c: { row: number }) => c.row > 0, { row: Number(v.row) })`,
  render(target, v, doc) {
    const r = dashboardValidateDrop((c: { row: number }) => c.row > 0, { row: Number(v.row) });
    target.append(statusLine(doc, JSON.stringify(r)));
  },
});
