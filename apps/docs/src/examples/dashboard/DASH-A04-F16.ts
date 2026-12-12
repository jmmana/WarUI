import { dashboardResolveHandle } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F16',
  title: 'Custom handle rendering',
  description: 'Consumers can supply a render function or template for each handle direction, with full control over markup and styling. The component keeps responsibility for pointer handling, ARIA attributes and the hit area. Custom handles can show state such as active or at-limit.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [sel('handle', 'handle', ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'])],
  api: [{ kind: 'Function', name: 'dashboardResolveHandle', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardResolveHandle(String(v.handle) as 'se', { se: 'corner-grip', default: 'edge-bar' })`,
  render(target, v, doc) {
    const r = dashboardResolveHandle(String(v.handle) as 'se', { se: 'corner-grip', default: 'edge-bar' });
    target.append(statusLine(doc, `template: ${r}`));
  },
});
