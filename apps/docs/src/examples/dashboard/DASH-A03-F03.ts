import { dashboardCanStartDrag } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F03',
  title: 'Drag-Cancel Zones',
  description: 'P0` `baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [sel('target', 'pressed', ['header', 'refresh button'])],
  api: [{ kind: 'Function', name: 'dashboardCanStartDrag', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardCanStartDrag({ closest: (s: string) => (v.target === 'refresh button' && s.includes('button') ? {} : null) }, {}, { handle: '.head' })`,
  render(target, v, doc) {
    const r = dashboardCanStartDrag({ closest: (s: string) => (v.target === 'refresh button' && s.includes('button') ? {} : null) }, {}, { handle: '.head' });
    target.append(statusLine(doc, `drag starts: ${r}`));
  },
});
