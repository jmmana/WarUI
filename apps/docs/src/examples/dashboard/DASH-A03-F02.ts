import { dashboardCanStartDrag } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F02',
  title: 'Drag Handles',
  description: 'P0` `baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [sel('target', 'pressed', ['header', 'body'])],
  api: [{ kind: 'Function', name: 'dashboardCanStartDrag', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardCanStartDrag({ closest: (s: string) => (s === '.head' && v.target === 'header' ? {} : null) }, {}, { handle: '.head' })`,
  render(target, v, doc) {
    const r = dashboardCanStartDrag({ closest: (s: string) => (s === '.head' && v.target === 'header' ? {} : null) }, {}, { handle: '.head' });
    target.append(statusLine(doc, `drag starts: ${r}`));
  },
});
