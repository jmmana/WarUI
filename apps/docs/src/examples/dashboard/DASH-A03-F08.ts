import { dashboardPointerTypeAllowed } from '@warlockcode/warui-core';
import { dashboardExample, num, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A03-F08',
  title: 'Pen Dragging and Pointer-Type Filtering',
  description: 'P2` `beyond-baseline`',
  expectedBehavior: 'The helper returns the result the dashboard uses while dragging.',
  controls: [sel('type', 'pointer', ['mouse', 'touch', 'pen']), toggle('touch', 'allow touch', true)],
  api: [{ kind: 'Function', name: 'dashboardPointerTypeAllowed', type: '(...) => result', description: 'Pure drag helper exported from the core package.' }],
  code: `dashboardPointerTypeAllowed(String(v.type), v.touch ? ['mouse', 'touch', 'pen'] : ['mouse', 'pen'])`,
  render(target, v, doc) {
    const r = dashboardPointerTypeAllowed(String(v.type), v.touch ? ['mouse', 'touch', 'pen'] : ['mouse', 'pen']);
    target.append(statusLine(doc, `allowed: ${r}`));
  },
});
